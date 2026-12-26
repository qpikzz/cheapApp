# CheapApp architecture

This document describes the B0 implemented shell, the implemented M1a.1 pure Rust domain/filesystem foundation, and the documented later product architecture. It records module boundaries, ownership, data flow, operations versus snapshots, the portable profile format direction, calculations, failure paths, and migration paths. M1a.1 implements only pure primitives under `src-tauri/src/{domain,filesystem,platform}`; no Tauri commands, UI, profile storage, or feature adapters exist. Reconciliations covered all 18 populated change specifications (90 required artifacts, 196 requirements, 460 scenarios) including the R5.1 shell, localization, Dashboard/Share/Support, AI, and Market Data ownership contracts.

## 1. Architectural style

CheapApp is documented as a local-first modular monolith:

- **Presentation (React + TypeScript)**: renders screens, navigation, keyboard interaction, tables, charts, forms, and previews. Receives only view data needed by a screen.
- **Application commands (typed boundary)**: validate requests, coordinate use cases, and route all mutations through shared validation and persistence paths.
- **Domain (pure Rust modules)**: own money, calendar logic, projections, allocation, coverage, and validation rules. Financial rules live in one place per capability; consumers link instead of duplicating calculations.
- **Adapters (Rust boundary)**: handle encrypted profile files, safe replacement, backups, imports, exports, market providers, and model providers.
- **IPC**: narrow typed bridge, explicit errors, stable IDs, decimal strings at the JavaScript boundary, bounded payloads.
- **Storage**: one portable encrypted primary profile file per profile; no SQL database; no mandatory server, hosted account, telemetry, cloud sync, local HTTP backend, or central API key.

Dependency direction points toward domain contracts. UI state must never hold decrypted keys or authoritative financial data operations. Every mutation, including an accepted AI proposal, passes through the same validation and persistence path as direct user entry.

### B0 implemented boundary plus M1a.1 foundation

The shell remains the only UI boundary:

- React renders `<main class="blank-root" data-testid="cheapapp-blank-root" />` with no visible content.
- Tauri opens one native window titled `CheapApp`; `lib.rs` adds module exports for `domain`, `filesystem`, and `platform` while `run()` and `main.rs` remain unchanged.
- M1a.1 under `src-tauri/src/domain/` implements fixed-scale exact `Decimal` (`i128`, 18 fractional digits), supported currency codes/registry (`currency-policy-v1`), currency-aware `Money`, Gregorian dates/year-months, UTC/local-time conversion helpers, clock/local-time providers with rollback detection, and typed UUID v4 IDs.
- M1a.1 under `src-tauri/src/filesystem/` and `platform/time.rs` implements Windows `%APPDATA%/CheapApp/` and Linux XDG user-data resolution, safe `profiles/`, `locales/`, `themes/`, `backups/`, and `config.json` layout initialization, resource/path validation with traversal rejection, external portable profile path acceptance, and OS clock/time adapters. Tests use injected/temp paths.
- No Tauri commands, frontend behavior, profile encryption/storage, backups, theme/locale loading, providers, or feature UI exist. Closed-month/backup consumers must wire the foundation primitives when those capabilities are implemented.

## 2. System diagram

```text
+----------------------------------------------------------------------+
|                         CheapApp desktop                            |
|                                                                      |
|  +----------------------------------------------------------------+  |
|  | Presentation: React + strict TypeScript (UI state, navigation)  |  |
|  |  Home | Statement | Accounts | Planning | AI Chat | Settings    |  |
|  +--------------------------------+-------------------------------+  |
|                                   | view data / typed requests        |
|                                   v                                  |
|  +----------------------------------------------------------------+  |
|  | Application commands: validate, coordinate use cases, previews  |  |
|  +--------------------------------+-------------------------------+  |
|                                   | domain calls                      |
|                                   v                                  |
|  +----------------------------------------------------------------+  |
|  | Pure Rust domain                                                |  |
|  |  money/precision | calendar | projections | validation          |  |
|  |  planning/allocation | reserve coverage | statement/account rules|  |
|  +--------------------------------+-------------------------------+  |
|                                   | adapter ports                     |
|                                   v                                  |
|  +----------------------------------------------------------------+  |
|  | Adapters                                                       |  |
|  |  profile encryption/storage | backups | import/export (XLSX/CSV)|  |
|  |  market-data providers      | AI model providers                |  |
|  +-----------+---------------------+--------------------+----------+  |
+--------------|---------------------|--------------------|-------------+
               | local files         | optional HTTPS     | optional local/remote
               v                     v                    v
      One portable encrypted    Bank of Russia /     Local LLM endpoint or
      profile file + backups    MOEX ISS /           external provider using
      in selected directories   CoinPaprika          user's own key
```

Simplified data flow for a normal statement entry:

```text
User keystroke
  -> React table cell validation (shape/focus only)
  -> IPC command: createStatementRow(payload)
  -> Application command: validate category IDs, date, currency, rate facts
  -> Domain: compute conversion facts / validate rules (no account balance mutation)
  -> Adapter: encrypt and safely replace profile file
  -> View projection: return minimal row/aggregate data to UI
  -> UI refreshes visible aggregates and preserves focus
```

## 3. Module boundaries and ownership

| Layer / module | Owns | Must not own |
|---|---|---|
| React presentation (`src/`) | Fixed six-destination shell, collapsible navigation, bounded-region layouts, accessible labels, tables/forms/charts/maps, keyboard focus, loading/error/empty presentation, and theme/localization token consumption | Decrypted keys, authoritative validation rules, persistence, provider credentials, duplicate financial calculations |
| Application commands | Request validation, use-case orchestration, permission checks at request time, preview/apply separation for AI proposals, preference/session generation checks, error normalization | Pure business formulas duplicated from domain; direct UI state mutation |
| Domain: money/precision | Decimal representation, minor units, currency-aware rounding, deterministic allocation, conversion formula `A × S / T` | Network calls, file I/O, UI formatting decisions |
| Domain: calendar | Full calendar dates, `YYYY-MM` period keys, closure boundaries, observation lookup on or before a date, dates vs instants | System timezone assumptions without policy; UI date display |
| Domain: statement/account rules | Required fields, type/category/subcategory validation, positive amounts, active category-candidate query without a fixed tree cap, independence of statement rows and account balances, one observation per account per day, credit-only negative balance, net worth debt subtraction once | Storage encryption, market price fetching, suggestion overlay presentation or local comment cache |
| Domain: planning/budget | Plan snapshots, parent Auto/override semantics, over-allocation detection, month closure, closed-month and batch row-action warnings, actual/planned delta, recommendations `max(0, delta) × share / 100`, reserve coverage formulas using the accepted anchored three-month history, zero-denominator states | Account transfers or balance mutation |
| Domain: holdings/market calculations | Dated quantities, unit normalization, valuation from price × quantity, quote freshness/unsupported flags, local per-equity position-value/turnover inputs, verified sector-family mapping, top-four eligibility/weighting, bond-convention guardrails | Trade ledger, cost basis, tax, realized returns; provider protocol details |
| Profile adapter | Versioned container encode/decode, KDF/DEK handling, authenticated encryption, safe temporary write/replace, concurrent-writer detection, migration/rollback | Profit/loss or budget logic |
| Backup adapter | Monthly naming/identity per profile, selected directory, last-three-calendar-month pruning after verification, manual copy preservation | Deleting unrelated files or manual copies |
| Data-exchange adapter | Strict prepared XLSX/CSV parsing, preview/error/duplicate detection, validated import through the same command path, XLSX export with plaintext warning, sanitized allowlisted PNG Share encoding/local save, formula/macro/external-link avoidance | Arbitrary workbook inference, ODS/bank import (M1 exclusion), desktop screenshots, network publication |
| Market-data adapter | Optional provider calls, broad requests, caching with provenance/freshness, timeouts/rate limits/backoff/cancellation, stale/partial flags | Transmitting holdings, balances, statement rows, filenames, or credentials |
| AI adapter | Local/optional external provider transport with user key, bounded Market Data tools, credential boundary | Applying mutations without confirmation, enforcing permissions solely by prompt |
| Personalization/locale layer | Profile-scoped theme tokens, custom Light/Dark accent derivation, locale catalogs/formatting, responsive shell state, reusable accessible component conventions | Financial calculations, provider policy, support eligibility, export allowlists |
| Settings adapter | Profile preferences (theme, custom accents, locale, sidebar, display currency, map visibility/weighting, support reminders, AI permissions/connection preferences, category/planning/backup preferences), permissions, credential preference storage | Storing device-specific paths/credentials without revalidation after transfer |

## 4. Data flow by workflow

### 4.1 Profile open, switch, and close

1. User selects a profile path and enters password.
2. Profile adapter reads bounded container structure, validates version/size/shape defensively, derives KEK, unwraps DEK, authenticates/decrypts payload.
3. On authentication failure, show neutral wrong-password-or-damaged-file message; never replace the file or expose contents.
4. On success, application loads profile view state; UI renders with encrypted data only in memory as needed.
5. Switch, manual exit, or close clears the previous profile's view data, open Share previews, theme previews, suggestion/comment-history overlays, pending dialogs, and other transient surfaces; cancels or isolates in-flight work and preference writes using the session generation; and prevents late responses from writing into the destination profile. Destination-profile preferences load only after the prior session state is cleared.
6. Reopening always requests the password; no idle or OS-lock auto logout in MVP.

### 4.2 Statement entry

1. UI collects type, full date, category/subcategory IDs, amount, original currency, optional account reference, comment/tags.
2. Command validates required fields and positive amount; a category service answers type/parent/text candidate queries for the active Russian/English locale with trimmed, case-folded matching, complete deterministic results without a fixed category-count cap, and excludes archived categories for new entries. UI applies the two-character display threshold; query source does not mutate state or perform network I/O.
3. Currency logic stores original amount and conversion facts (rate source, effective date, nominal units, manual override). Entry previews original, conversion, base equivalent, rate source, and effective date before save.
4. Recording/editing/deleting never modifies an account balance observation. Duplicate gets a new stable ID. Blank placeholder grid cells never create rows.
5. Refunds are separate income rows; a mixed purchase requires two independent rows; no transfer type or recurring entries.
6. UI offers immediate Income/Expense choices for a blank focused type cell; category, subcategory, and comment matching starts at two trimmed characters; composition-safe bounded suggestions hide at one character, Escape, or blur. Tab accepts only a visibly highlighted suggestion into the current cell and never fills other cells. Comment history comes only from this profile's saved comments (excluding drafts, the row's own comment, and other profiles) and is rebuilt/matched locally without a network service.

### 4.3 Manual account observations and valuation

1. Monetary accounts store dated cash balance observations; at most one observation per account per calendar day; same-day replacement supersedes the earlier entry.
2. On date D, value uses the latest observation on or before D; before first observation balance is unknown. No synthetic rows for missing dates.
3. A correction changes the observation and recomputes affected periods through the next actual observation; it never creates income or expense.
4. Holdings accounts store dated asset quantities. Valuation uses quote price/rate at valuation date with unit normalization; revaluation affects net worth/capital history without posting statement activity.
5. Net worth subtracts actual credit debt exactly once and excludes unused credit limits. Only credit accounts may have negative balances.

### 4.4 Planning, closure, and budget summary

1. Plans are snapshot documents per `YYYY-MM` in a selected currency with target amounts by stable category/subcategory IDs, source metadata, saved base equivalents, per-month allocation shares, close status, and corrections.
2. Blank/copy-previous-plan/copy-actual flows create independent snapshots. Unused limits never carry forward. Allocation percentages inherit from the previous month independently of copied amounts; newly created eligible destination accounts enter current and later months at 0% without redistributing existing shares or changing existing recommendations.
3. Children consume the parent limit; they never add to it. A parent target defaults to Auto from present child targets and becomes an explicit override when set, persisting through child edits and copies until Auto is restored. Missing child targets remain missing, a missing parent limit differs from intentional zero, and an override below the child sum still calls out over-allocation without rewriting values.
4. Month close occurs automatically on the first day of the next month, including across year boundaries or when reopening later. Closure and recalculation never mutate Statement rows or account observations. Intentional add/edit/delete/duplicate/date-move/import/undo writes affecting a closed month warn first; date moves check both source and destination months, a batch uses one confirmation naming all affected closed months, cancel changes nothing, and confirm applies only requested changes, recalculates affected results, and preserves account observations and copied plans.
5. Actual delta = actual income − actual expenses. Planned delta is comparison only.
6. Recommendations use only the selected accounts and editable shares; complete allocation equals 100%; output is `max(0, actual delta) × share / 100`, zero on deficits; never transfer or post. Planning's half-width allocation editor groups each percentage with its matching recommended amount and wraps long labels without overlap; Budget Summary supplies percentages, amounts, currencies, labels, and completeness, while Planning owns layout and the adjacent Support slot.
7. Reserve coverage uses only accounts selected for the reserve:
   - Primary = selected capital at relevant date / selected month's actual expenses.
   - Secondary = selected capital / average monthly expenses for the three calendar months ending at the accepted selected-period anchor (DEC-014/IR-002): selected month if closed, otherwise the most recent closed month before it.
   - Zero denominator displays "No expenses"; insufficient history shows available closed month count and hides average if none; untracked months are not zero-spend months. Pending income alone leaves complete coverage valid; pending selected-month expenses make primary coverage incomplete with known reserves visible; pending historical expenses make only secondary coverage incomplete; unavailable reserves make coverage unavailable while complete actual delta/recommendations remain usable.
8. Planning is one vertically scrollable destination with separate income/expense tables, expandable subcategories, inline plan-vs-actual difference text without a separate difference column, four independent drillable plan/actual by income/expense pies returning with Back, and a half-width allocation editor. It shows no overrun alert banner. Its adjacent support slot contains only eligible Support content and leaves no placeholder when unavailable; Support owns eligibility/content and Dashboard's Home Share square is not repeated here.

### 4.5 Currencies

- Immutable base currency per profile; reversible display selection; each object keeps native currency and dated conversion facts.
- Use Bank of Russia rates effective on transaction date unless manually overridden; normalize published nominal units and directions.
- Conversion: with RUB per one source unit `S` and RUB per one target unit `T`, `A × S / T`; RUB has unit rate 1.
- Offline: offer latest cached rate no later than requested date, show age, allow manual entry; if none, request rate or mark pending/incomplete. Never invent a rate, silently use future data, or treat unavailable as zero.
- Never repeatedly convert rounded display values. Copying a plan retains native values and refreshes base equivalents; saved base equivalents are frozen at save time.
- Header and Settings render the same active-profile display-currency preference; changing either updates the other immediately and never rewrites base currency, native currencies, stored conversion facts, or account history.
- Default `currency-policy-v1` (DEC-012): JPY-like zero-minor-digit currencies use 0 minor digits; other supported fiat uses 2; rates retain source precision; intermediate conversion uses exact/rational or checked decimal with at least 12 fractional digits; final target amounts round once, half away from zero; converted facts record the policy version. Binary floating point is prohibited.

### 4.6 Holdings and market data

- Brokerage/crypto positions track instrument identity, dated quantities, quote currency, price, source, quote date, valuation. Use dated quantities for historical views.
- Normalize price units before multiplying quantity by unit price; distinguish individual shares from lots and percent-of-face bond quotations from cash prices. Bond valuations require explicit convention before support.
- Mark unsupported or stale prices visibly; no fabricated intraday data or synthetic zero prices.
- Market fetching is optional, disable-able, directly client-initiated. Prefer broad requests; never transmit account quantities, balances, statement rows, filenames, or credentials. Cache provider, instrument ID, quote currency, effective/retrieval times, units, delay, freshness. Respect timeouts, rate limits, cancellation, invalid payloads, backoff; do not overwrite valid cached values with failed responses.
- Holdings supplies a local position-value input for each eligible equity, aggregated across accounts for the same instrument at the selected valuation date using complete currency conversion; incomplete/stale/unconvertible positions are excluded or flagged rather than represented as zero. No quantities, account IDs, or values are transmitted to providers.
- Market Data owns verified sector classification/mapping-version provenance, return/turnover eligibility inputs, final weighting, and top-four selection. The compact Home map shows the top four eligible equities by highest selected weight globally; multiple top-four equities may share one industry and no per-sector quota applies.
- Profile-scoped map toggles select equity or crypto visibility independently. Weighting uses turnover or position value per profile; entries missing the selected weight are excluded or flagged rather than assigned zero. Complete eligible equities remain available when another instrument is incomplete.
- The expanded sector map groups verified equities into nine approved families (financials; oil and gas; IT and telecom; metals and mining; electric utilities; consumer; chemicals and petrochemicals; real estate and construction; transport) plus Other for unmapped instruments, with filtering, source/mapping provenance, and index-coverage caution. Classification is never inferred from index membership. Dashboard owns presentation; Market Data owns the map inputs; missing weights never become zero.

### 4.7 AI assistant

1. Chat is profile-isolated; AI Chat replaces the section sidebar with a profile-scoped conversation list, New chat action, active conversation title in the header, and Back. Conversation selection/creation is local. New chat gets one greeting and one finance-specific input hint from separate neutral localized Russian/English pools selected independently through an injectable controlled RNG; the selected pair is stored with the conversation and remains stable across redraws. Copy contains no personal data and no suggestion-button clutter.
2. Each request checks granular field/group permissions in application code before constructing outbound content. Permission state covers the ten R5.1 switches (profile name, profile currency, income, expenses, transaction comments, account balances, holdings, budget targets, savings reserve, market data) plus birth date, categories, individual transactions, and calculated/derived values; all default off or minimal and revoke before the next request. Derived values that would reveal a denied source require explicit permission for that source or are omitted. Default minimal disclosure; show what leaves the machine, to which provider, and only send after an explicit user send action.
3. Never include passwords, keys, raw profile, or unrelated fields. Treat model output and imported text as untrusted. Prompt injection cannot widen permissions; rendering/store cannot execute code, formulas, HTML/script, embedded links, shell, or filesystem access.
4. AI may request current quotes or market metrics only through a bounded Market Data tool using public instrument/metric identifiers, provider policy, source/freshness labels, and permission checks. It receives no account quantities or balances and has no arbitrary network/file/shell/code tool.
5. AI may analyze, explain, and prepare proposals. A proposal contains exact before/after preview, impacted records, and consequences. Applying requires explicit user confirmation and revalidation of permissions, data version, record/session generation, and business rules. Stale, cancelled, already-applied, rejected, or cross-profile proposals are rejected visibly without mutation and are not replayed after reopen.
6. Conversations, permissions, connection settings, and proposal state are bound to the active profile/session. A switch/logout/close cancels or isolates in-flight work and rejects late responses. Credential storage, chat retention, first models/endpoints, and key policy remain subject to reviewed decisions (OQ-013/OQ-014); keys never enter prompts, logs, exports, share images, diagnostics, or another provider's view.

### 4.8 Personalization, shell, and localization

1. The fixed shell exposes six destinations (Home, Statement, Accounts, Planning, AI Chat, Settings) with a collapsible sidebar (~224px expanded, ~74px compact); AI Chat swaps the section list for conversations, New chat, and Back. Header controls cover display currency and theme; no global add control exists.
2. Resolved profile tokens drive all screens and R5.1 breakpoints down to the 720x480 minimum. Sidebar/workspace/table regions keep bounded overflow, long values wrap or expose detail, and focus stays on the same logical control when a breakpoint changes. No page-wide horizontal scrolling is introduced.
3. Light and Dark defaults are `#007676` and `#55DAD0`; users may choose swatches or six-digit HEX accents only for Light/Dark, with derived shades and contrast validation. Invalid candidates are rejected without displacing the last valid accent; Reset restores the theme default. Y2K (Windows 95 gray beveled/navy), Premium (dark restrained gold/serif/coin glyph), and Cosmos (true black/sparse stars/minimal glow) have independent palettes.
4. The header theme control toggles only standard themes: Light↔Dark; Y2K→Dark; Premium/Cosmos→Light. It retains the destination standard custom accent, reflects profile state immediately, and changes neither locale nor financial facts.
5. Russian and English ship at launch. Authored strings use semantic keys; locale changes immediately reformat labels, dates, numbers, currency presentation, plurals, and keyboard hints while preserving user-authored text and stored financial/calendar facts. Missing keys fall back safely without raw keys or private data.
6. Header and Settings share one profile preference source for display currency, theme, locale, sidebar, map visibility/weighting, support reminders, AI permissions/connection preferences, category configuration, planning settings, backup preferences, and other personalization. Profile-scoped writes are session-bound; late completions are rejected and transient UI is cleared on switch/logout/close. Invalid accents, missing translations, long localized text, and breakpoint changes remain operable.

### 4.9 Dashboard, Share, and Support

1. Dashboard consumes owner projections and renders Home: capital period control/trend, income/expenses/actual delta/coverage, market strip, equity/crypto maps, and a single-row attention area separating projected risk from observed overrun. Planned or pending inputs are not recomputed locally, no budget progress bar is required, and alert banners are Home-only.
2. Home shows optional Support content from `support` beside a quiet square Share button. The square's side equals the rendered banner height; the entire square opens Share preview and has no nested action. Support may be hidden/ineligible with no empty placeholder; Share stays available. Support renders no network request and uses no invented payment URL.
3. Share preview is local and owner-driven: selected period plus independent income, expenses, closing balance, capital change, actual delta, and optional compact cumulative-delta chart (suggested presets and 1080px 1:1 PNG are defaults). It uses real selected-period totals and historical observations through existing owners, labels dates/currency/meaning/gaps, never infers closing capital from cash flow, and never zero-fills unavailable data. Export is disabled without content.
4. Data Exchange owns the separate allowlisted PNG rendering/encoding/local save: output matches preview, strips metadata, excludes identifiers/private paths/AI context/raw transaction detail/hidden text, never screenshots the desktop, never uploads/posts/links, and warns that PNGs are unencrypted and derived curves may disclose cash flow. Cancel/overwrite/write failure are explicit; previews clear on session change.
5. Planning's adjacent Support slot renders only when the selected month's complete actual delta is positive, strictly exceeds the immediately previous complete month's complete actual delta, comparison is complete, and reminders are enabled; otherwise no banner and no invented comparison. Support owns eligibility/content; Planning owns the layout; Budget Summary/Planning own complete-delta inputs.
6. Settings reminder disable requires a simple user-initiated confirmation; cancel writes nothing/changes nothing, confirm persists only that profile's preference and hides all placements immediately. Service visibility is independent of reviewed HTTPS destination availability; unconfigured services have no active link and destinations open only by explicit activation without financial/profile identifiers or tracking parameters. OQ-015 remains open; no payments or callbacks occur in-app.

## 5. Operations versus snapshots

| Category | Nature | Rules |
|---|---|---|
| Statement row | Recorded operation/event | Has stable IDs, original money, stored conversion facts; edits/deletes go through command validation; optional account reference never posts to balance |
| Balance observation | Dated snapshot observation | At most one per account per day; same-day replacement supersedes; no synthetic missing dates; corrections recompute future periods through next observation |
| Asset quantity | Dated snapshot of quantity | Historical valuation uses dated quantities; valuation changes are not income |
| Plan | Monthly snapshot | Copies are independent; closures mark status; post-close intentional row actions warn and recalculate affected reports without altering account observations or other copied plans |
| Backup | Point-in-time encrypted copy | Monthly automatic copies, retention after verification; manual copies never deleted; restore never overwrites valid current profile before verification |
| Calculations | Derived cache | Rebuildable only; invalidate after source changes; never a second mutable source of truth |
| Export | Derived plaintext artifact | Outside encrypted protection; contains only intended financial data, excludes keys/private configuration/AI credentials |

The system must not create dual mutable sources of financial truth. Cached aggregates are tagged as rebuildable and invalidated after source changes.

## 6. Portable profile container direction

The following is the agreed **direction** from the master specification, not a finalized cryptographic standard or valid fixture. Implementation requires specialist review, pinned version mapping, and interoperability fixtures before shipping.

```json
{
  "header": {
    "version": 1,
    "salt": "<base64>",
    "key_nonce": "<base64>",
    "data_nonce": "<base64>",
    "encrypted_key": "<base64 wrapped DEK and tag>"
  },
  "payload": "<base64 ciphertext and tag>"
}
```

- One primary UTF-8 JSON container; binary fields Base64.
- Publicly observable: filename, format version, opaque structural fields. No public display name or balances. Optional login in filename is identifying metadata, never a key.
- v1 direction: Argon2id derives a 32-byte key encryption key (KEK) from password and fresh 16-byte random salt; random independent 32-byte data encryption key (DEK); XChaCha20-Poly1305 authenticated encryption for key wrapping and payload with separate fresh 24-byte nonces and 16-byte tags; OS cryptographic randomness; reviewed maintained libraries only.
- Version mapping must pin algorithm identifiers, input encoding, and KDF parameters across platforms; do not let library defaults silently change them.
- Authenticate metadata with deterministic associated-data encoding and domain separation for key wrapping vs payload. Keep mutable wrapping fields out of payload authentication dependencies so password rotation can rewrap the DEK without rewriting unchanged payload ciphertext.
- Password change uses fresh salt and wrapping nonce; every payload encryption uses a fresh data nonce. Never persist plaintext keys, plaintext password, or a standalone password verifier. Keep sensitive buffers short-lived.

### Versioned data dictionary

| Record | Required/optional fields and relationships |
|---|---|
| `Profile` | `id` (stable UUID independent from salt), `name` (display name distinct from filename/login), `birth_date` (recorded instead of stale age; do not require disclosure without confirmed need), `currency` (base ISO code), `created_at`, `updated_at` |
| `gen_info` | Financial-band category concept (semantics open), derived balance, spending and income category trees with stable IDs, parent/type, archive state, consistent `updated_at` |
| `statement` | IDs, type (income/expense), full date, category/subcategory IDs, original money, stored conversion facts (source/effective date/nominal/manual override), optional account ID, comment, searchable tags |
| `accounts` | ID, name, type (debit/savings/brokerage/crypto/credit), native currency, dated balance observations, reserve selection, dated asset quantities for holding accounts |
| `assets and quotes` | Stable provider or custom identity, network where relevant, unit convention, quantity, prices, rates, dates, provenance, manual overrides |
| `plans` | Year-month, currency, target amounts by stable ID, source metadata, saved base equivalents, per-month account shares, close status, corrections |
| `calculations` | Rebuildable cached aggregates only; invalidated after source changes |
| `settings` | Display currency; per-profile theme/custom standard accents, locale, sidebar state, map visibility/weighting, support reminders, AI permissions/connection preferences, category/planning/backup preferences; device-specific paths and credentials revalidated after transfer |
| `AI state` | Profile-bound conversations if retained, consent scope, proposal state; never silently replay a queued mutation |

Wealth bands suggested by the canvas (USD boundaries 100, 500, 1,000, 5,000, 10,000, 50,000, 100,000, 1,000,000, 10,000,000, 100,000,000 with an open upper band) stay separate from transaction categories; purpose, calculation basis, negative values, date, and exact boundaries need confirmation and must never be used for pricing or external targeting.

## 7. Calculation ownership summary

| Calculation | Owning capability | Rule |
|---|---|---|
| Account value on date D | `accounts` | Latest observation on or before D; unknown before first; no synthetic rows |
| Net worth | `accounts` | Sum positive asset values minus actual credit debt once; exclude unused credit limits |
| Statement totals | `statement` | Sum positive income or expense rows with stored currency facts; independent from account balances |
| Currency conversion | `currencies` | `A × S / T` with RUB unit rate 1; dated rates; manual override stored; unavailable ≠ zero |
| Actual delta | `budget-summary` | Actual income − actual expenses |
| Recommended top-up | `budget-summary` | `max(0, actual delta) × share / 100`; complete shares = 100%; display only |
| Primary coverage | `budget-summary` | Selected reserve capital / selected month's actual expenses; zero denominator "No expenses" |
| Secondary coverage | `budget-summary` | Selected reserve capital / average expenses for three calendar months ending at the accepted selected-period anchor DEC-014/IR-002 (selected month if closed, else latest closed month before it); insufficient history handled explicitly |
| Plan parent/child remaining | `planning` | Children consume parent limit; parent Auto follows present children while explicit override persists through edits/copies; missing limit ≠ intentional zero; over-allocation called out without rewriting values |
| Deterministic allocation | `currencies`/`budget-summary` boundary (proposed rule) | Floor positive shares to minor units; distribute leftover units by largest fractional remainder, tie break by stable ID; verify displayed total equals distributable amount |
| Holdings valuation and equity map input | `holdings` | Normalized unit price × dated quantity; valuation change not income; stale/unsupported marked; local per-equity aggregate position-value input excludes/flags incomplete positions and transmits no quantities |
| Sector classification, weighting, top-four selection | `market-data` | Verified sector-family mapping plus Other; turnover/position-value weighting from owner inputs; top four eligible equities globally, no per-sector quota; missing weight excluded/flagged, never zero |
| Share snapshot content | `dashboard` | Selected-period owner totals and optional cumulative-delta history; labels dates/currency/metrics/gaps; no inferred closing capital or zero-fill; exact preview/PNG parity |
| Support eligibility | `support` (consuming owner deltas) | Home eligibility/content owned by Support; Planning requires complete positive selected-month actual delta strictly above complete previous-month delta and enabled reminders; no invented comparison |
| PNG encoding and local save | `data-exchange` | Allowlisted Share snapshot only; separate render surface, metadata stripped, no screenshot/upload/hidden content; cancel/overwrite/write failure explicit |
| Display currency preference | `currencies` | One profile-scoped preference shared by header/Settings and all displays/entry defaults; reversible without changing base/native facts |

Consumers link to the owning capability instead of duplicating formulas.

## 8. Failure paths

| Failure | Required behavior |
|---|---|
| Wrong password or damaged profile | Neutral "wrong password or damaged file" message; expose no contents; never overwrite input |
| Unsupported profile version | Reject without overwriting; report unsupported version |
| Interrupted save/migration/password change | Keep last valid file recoverable via safe temp encrypted write, verification, flush, platform-appropriate replacement, rollback plan |
| Concurrent writers | Detect stale simultaneous writers and report conflict; single-writer semantics |
| Backup storage unavailable/full | Preserve older automatic copies; report failure; never prune without verifying new copy |
| Backup folder moved/missing or backups disabled | Define explicit behavior; never fabricate success; do not delete manual copies |
| Restore of backup | Verify restore before replacing valid current profile |
| Missing currency rate/quote | Pending/incomplete result; no invented rate, no silent future data, no synthetic zero price; other features remain usable |
| Zero denominator in coverage | Display "No expenses"; show incomplete result when required values missing |
| Closed-month edit | Warn and recalculate affected reports; preserve copied plans |
| Over-allocation/overrun | Call out over-allocation at edit time; overrun warning only on Home; never block real expenses |
| Import malformed/ambiguous/duplicate | Validate, preview, highlight errors/duplicates, allow cancellation, no silent partial import; re-import must not silently double totals |
| Export contains formula-like text | Treat cell text as data; do not execute formulas/macros/external links |
| Share content missing/empty | Label the gap instead of zero-filling; disable PNG export when no content exists; never infer closing capital; if save/write fails preserve preview and report unsaved state |
| Support hidden/unavailable comparison/no destination | Leave no empty Support placeholder; keep Share available; suppress Planning placement without inventing comparison; show no active link for unconfigured service and invent no URL |
| Invalid custom accent/theme preview | Reject invalid/low-contrast HEX with field feedback; keep last valid token set; custom accents affect only Light/Dark |
| Missing localization key | Safe fallback/neutral label; keep control operable; do not expose raw keys or private data |
| AI permission denied / stale proposal / cross-profile request | Reject before outbound assembly or apply-time mutation; enforce ten R5.1 switches plus broader groups in code; show no forbidden data; retain text after transport failure |
| Profile switch with in-flight request or preference write | Cancel/isolate using session generation; reject late response; clear transient previews/overlays; prevent previous-profile mutation or leakage |
| Market provider timeout/invalid payload/rate limit | Respect backoff/timeouts/cancellation; warn stale/partial; retain valid cache; missing map weight excludes/flags instead of zero |
| Unsupported/stale holding price | Mark visibly; incomplete capital; no fabricated intraday data; complete eligible equities remain available |
| Errors generally | State what failed, whether data was saved, and how to proceed |

## 9. Migration and portability paths

- **Profile format versioning**: version mapping pins algorithms, encoding, KDF params; unsupported input rejected without overwrite; migration must preserve last valid file and rollback on failure.
- **Password rotation**: rewrap DEK with fresh salt/wrapping nonce; payload ciphertext unchanged unless re-encrypted; fresh data nonce per new payload encryption. Rewrapping cannot revoke a stolen DEK; older copies still accept earlier passwords.
- **Cross-OS move**: one portable file opened by the compatible app, file path, and password; device-specific paths/credentials in settings are revalidated; profile portability is Q-compatible and tested across Windows/Linux.
- **Plan copy**: retain native values; refresh saved base equivalents using rate available at save time; parent Auto/override state and allocations inherit independently; no unused-limit carryover.
- **Category rename/archive**: stable IDs survive renames; archived referenced items remain resolvable in history and excluded from new suggestions; different parents may each have an Other child.
- **Personalization transfer/switch**: theme, custom standard accents, locale, sidebar state, display currency, map visibility/weighting, support reminders, AI permission/connection preferences, category/planning/backup preferences, and other settings are profile-scoped and portable only through the encrypted profile or reviewed device preferences; device paths/credentials are revalidated and transient previews never migrate between profiles.
- **Backups**: monthly automatic copies per profile; restore separately from current file; earlier backup accepts password used when made.
- **Loss/compromise recovery vs routine rotation**: distinguish them; no server reset, secret backdoor, hardware binding, compulsory keyfile, or promised recovery. An unlocked session/compromised OS/rollback to valid old file have different risks and must be documented to users.

## 10. Testing strategy

- **B0 actual**: Vitest/jsdom blank-root tests (6 tests) verify one empty mounted `main[data-testid="cheapapp-blank-root"]`, no starter content/controls/media/text, missing-mount detection, visible-child detection, visible-text detection, and loud failure when `#root` is missing. Native smoke procedure and helper fixtures exist under `tests/`; Windows built-mode and dev-mode automated smoke passed on 2026-12-26 with zero console errors (built with Vite stopped and network available; dev with process/port cleanup and isolated state unchanged). Real offline launch, human visual review, and Linux hosts remain pending.
- **Capability tests** are specified in each change's `tasks.md` and delta spec scenarios. All 18 changes (90 required artifacts, 196 requirements, 460 scenarios) have authored specs with named scenarios; M1a.1 foundation unit tests (39) are executed, while all product capability implementation tasks and product scenarios remain planned/unexecuted. The existing 36 automated frontend tests (6 blank-root tests plus 30 native-smoke helper fixtures) and native smoke procedure are not substitute evidence for product behavior. See [traceability.md](traceability.md).
- Test placement: frontend unit tests under `tests/unit/`; native smoke instructions/scripts under `tests/native/`.
- Tests must be non-vacuous, use synthetic data only, cover normal/failure/boundary paths, and distinguish planned scenarios from executed evidence.
- State actual OS coverage; DOM tests do not prove native behavior.
