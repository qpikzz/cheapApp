# CheapApp architecture

This document describes the B0 implemented shell and the documented later product architecture. It records module boundaries, ownership, data flow, operations versus snapshots, the portable profile format direction, calculations, failure paths, and migration paths. M1 modules are planned only; no M1 code exists in the repository.

## 1. Architectural style

CheapApp is documented as a local-first modular monolith:

- **Presentation (React + TypeScript)**: renders screens, navigation, keyboard interaction, tables, charts, forms, and previews. Receives only view data needed by a screen.
- **Application commands (typed boundary)**: validate requests, coordinate use cases, and route all mutations through shared validation and persistence paths.
- **Domain (pure Rust modules)**: own money, calendar logic, projections, allocation, coverage, and validation rules. Financial rules live in one place per capability; consumers link instead of duplicating calculations.
- **Adapters (Rust boundary)**: handle encrypted profile files, safe replacement, backups, imports, exports, market providers, and model providers.
- **IPC**: narrow typed bridge, explicit errors, stable IDs, decimal strings at the JavaScript boundary, bounded payloads.
- **Storage**: one portable encrypted primary profile file per profile; no SQL database; no mandatory server, hosted account, telemetry, cloud sync, local HTTP backend, or central API key.

Dependency direction points toward domain contracts. UI state must never hold decrypted keys or authoritative financial data operations. Every mutation, including an accepted AI proposal, passes through the same validation and persistence path as direct user entry.

### B0 implemented boundary

At B0 only the shell exists:

- React renders `<main class="blank-root" data-testid="cheapapp-blank-root" />` with no visible content.
- Tauri opens one native window titled `CheapApp`; `lib.rs` and `main.rs` only run `tauri::Builder::default()`.
- No domain modules, commands, adapters, storage, providers, or feature UI exist. Do not create empty abstractions or placeholder modules at B0.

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
| React presentation (`src/`) | Layout, navigation, input handling, focus management, table/chart rendering, accessible labels, loading/error/empty presentation | Decrypted keys, authoritative validation rules, persistence, provider credentials, duplicate financial calculations |
| Application commands | Request validation, use-case orchestration, permission checks at request time, preview/apply separation for AI proposals, error normalization | Pure business formulas duplicated from domain; direct UI state mutation |
| Domain: money/precision | Decimal representation, minor units, currency-aware rounding, deterministic allocation, conversion formula `A × S / T` | Network calls, file I/O, UI formatting decisions |
| Domain: calendar | Full calendar dates, `YYYY-MM` period keys, closure boundaries, observation lookup on or before a date, dates vs instants | System timezone assumptions without policy; UI date display |
| Domain: statement/account rules | Required fields, type/category/subcategory validation, positive amounts, independence of statement rows and account balances, one observation per account per day, credit-only negative balance, net worth debt subtraction once | Storage encryption, market price fetching |
| Domain: planning/budget | Plan snapshots, parent/child limit semantics, over-allocation detection, month closure, actual/planned delta, recommendations `max(0, delta) × share / 100`, reserve coverage formulas, zero-denominator states | Account transfers or balance mutation |
| Domain: holdings/market calculations | Dated quantities, unit normalization, valuation from price × quantity, quote freshness/unsupported flags, bond-convention guardrails | Trade ledger, cost basis, tax, realized returns; provider protocol details |
| Profile adapter | Versioned container encode/decode, KDF/DEK handling, authenticated encryption, safe temporary write/replace, concurrent-writer detection, migration/rollback | Profit/loss or budget logic |
| Backup adapter | Monthly naming/identity per profile, selected directory, last-three-calendar-month pruning after verification, manual copy preservation | Deleting unrelated files or manual copies |
| Data-exchange adapter | Strict prepared XLSX/CSV parsing, preview/error/duplicate detection, validated import through the same command path, XLSX export with plaintext warning, formula/macro/external-link avoidance | Arbitrary workbook inference, ODS/bank import (M1 exclusion) |
| Market-data adapter | Optional provider calls, broad requests, caching with provenance/freshness, timeouts/rate limits/backoff/cancellation, stale/partial flags | Transmitting holdings, balances, statement rows, filenames, or credentials |
| AI adapter | Local/optional external provider transport with user key, bounded tools, credential boundary | Applying mutations without confirmation, enforcing permissions solely by prompt |
| Settings adapter | Profile preferences, display currency, theme, backup preferences, permissions, support toggle, provider preferences | Storing device-specific paths/credentials without revalidation after transfer |

## 4. Data flow by workflow

### 4.1 Profile open, switch, and close

1. User selects a profile path and enters password.
2. Profile adapter reads bounded container structure, validates version/size/shape defensively, derives KEK, unwraps DEK, authenticates/decrypts payload.
3. On authentication failure, show neutral wrong-password-or-damaged-file message; never replace the file or expose contents.
4. On success, application loads profile view state; UI renders with encrypted data only in memory as needed.
5. Switch or manual exit/close clears prior UI state, cancels or isolates in-flight requests, and prevents late responses from writing into the new profile.
6. Reopening always requests the password; no idle or OS-lock auto logout in MVP.

### 4.2 Statement entry

1. UI collects type, full date, category/subcategory IDs, amount, original currency, optional account reference, comment/tags.
2. Command validates required fields and positive amount; resolves dependent suggestions by type and parent; excludes archived categories for new suggestions.
3. Currency logic stores original amount and conversion facts (rate source, effective date, nominal units, manual override). Entry previews original, conversion, base equivalent, rate source, and effective date before save.
4. Recording/editing/deleting never modifies an account balance observation. Duplicate gets a new stable ID. Blank placeholder grid cells never create rows.
5. Refunds are separate income rows; a mixed purchase requires two independent rows; no transfer type or recurring entries.

### 4.3 Manual account observations and valuation

1. Monetary accounts store dated cash balance observations; at most one observation per account per calendar day; same-day replacement supersedes the earlier entry.
2. On date D, value uses the latest observation on or before D; before first observation balance is unknown. No synthetic rows for missing dates.
3. A correction changes the observation and recomputes affected periods through the next actual observation; it never creates income or expense.
4. Holdings accounts store dated asset quantities. Valuation uses quote price/rate at valuation date with unit normalization; revaluation affects net worth/capital history without posting statement activity.
5. Net worth subtracts actual credit debt exactly once and excludes unused credit limits. Only credit accounts may have negative balances.

### 4.4 Planning, closure, and budget summary

1. Plans are snapshot documents per `YYYY-MM` in a selected currency with target amounts by stable category/subcategory IDs, source metadata, saved base equivalents, per-month allocation shares, close status, and corrections.
2. Blank/copy-previous-plan/copy-actual flows create independent snapshots. Unused limits never carry forward. Allocation percentages inherit from the previous month independently of copied amounts.
3. Children consume the parent limit; they never add to it. Missing limit differs from intentional zero. Over-allocation is called out at edit time.
4. Month close occurs automatically on the first day of the next month, including across year boundaries or when reopening later. Post-close edits warn, recalculate affected reports, and preserve independent copied plans.
5. Actual delta = actual income − actual expenses. Planned delta is comparison only.
6. Recommendations use only the selected accounts and editable shares; complete allocation equals 100%; output is `max(0, actual delta) × share / 100`, zero on deficits; never transfer or post.
7. Reserve coverage uses only accounts selected for the reserve:
   - Primary = selected capital at relevant date / selected month's actual expenses.
   - Secondary = selected capital / average monthly expenses across the last three closed months.
   - Zero denominator displays "No expenses"; insufficient history shows available closed month count and hides average if none; untracked months are not zero-spend months; missing inputs show incomplete result.

### 4.5 Currencies

- Immutable base currency per profile; reversible display selection; each object keeps native currency and dated conversion facts.
- Use Bank of Russia rates effective on transaction date unless manually overridden; normalize published nominal units and directions.
- Conversion: with RUB per one source unit `S` and RUB per one target unit `T`, `A × S / T`; RUB has unit rate 1.
- Offline: offer latest cached rate no later than requested date, show age, allow manual entry; if none, request rate or mark pending/incomplete. Never invent a rate, silently use future data, or treat unavailable as zero.
- Never repeatedly convert rounded display values. Copying a plan retains native values and refreshes base equivalents; saved base equivalents are frozen at save time.
- Default `currency-policy-v1` (DEC-012): JPY-like zero-minor-digit currencies use 0 minor digits; other supported fiat uses 2; rates retain source precision; intermediate conversion uses exact/rational or checked decimal with at least 12 fractional digits; final target amounts round once, half away from zero; converted facts record the policy version. Binary floating point is prohibited.

### 4.6 Holdings and market data

- Brokerage/crypto positions track instrument identity, dated quantities, quote currency, price, source, quote date, valuation. Use dated quantities for historical views.
- Normalize price units before multiplying quantity by unit price; distinguish individual shares from lots and percent-of-face bond quotations from cash prices. Bond valuations require explicit convention before support.
- Mark unsupported or stale prices visibly; no fabricated intraday data or synthetic zero prices.
- Market fetching is optional, disable-able, directly client-initiated. Prefer broad requests; never transmit account quantities, balances, statement rows, filenames, or credentials. Cache provider, instrument ID, quote currency, effective/retrieval times, units, delay, freshness. Respect timeouts, rate limits, cancellation, invalid payloads, backoff; do not overwrite valid cached values with failed responses.

### 4.7 AI assistant

1. Chat is profile-isolated; AI Chat replaces the section sidebar with conversations and provides Back.
2. Each request checks granular field/group permissions in application code (including history, tools, summaries, derived values) before constructing outbound content. Default minimal disclosure; show what leaves the machine and to which provider.
3. Never include passwords, keys, raw profile, or unrelated fields. Treat model output and imported text as untrusted.
4. AI may analyze, explain, and prepare proposals. A proposal contains exact before/after preview, impacted records, and consequences. Applying requires explicit user confirmation and revalidation of permissions, data version, and business rules.
5. Stale, cancelled, or cross-profile proposals are rejected without mutation. No silent writes, arbitrary shell access, or unrestricted file access.

## 5. Operations versus snapshots

| Category | Nature | Rules |
|---|---|---|
| Statement row | Recorded operation/event | Has stable IDs, original money, stored conversion facts; edits/deletes go through command validation; optional account reference never posts to balance |
| Balance observation | Dated snapshot observation | At most one per account per day; same-day replacement supersedes; no synthetic missing dates; corrections recompute future periods through next observation |
| Asset quantity | Dated snapshot of quantity | Historical valuation uses dated quantities; valuation changes are not income |
| Plan | Monthly snapshot | Copies are independent; closures mark status; post-close corrections recalculate affected reports without altering other copied plans |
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
| `settings` | Display currency, theme, backup preferences, permissions, support toggle, provider preferences; device-specific paths and credentials revalidated after transfer |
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
| Secondary coverage | `budget-summary` | Selected reserve capital / average expenses across last three closed months; insufficient history handled explicitly |
| Plan parent/child remaining | `planning` | Children consume parent limit; missing limit ≠ intentional zero; over-allocation called out |
| Deterministic allocation | `currencies`/`budget-summary` boundary (proposed rule) | Floor positive shares to minor units; distribute leftover units by largest fractional remainder, tie break by stable ID; verify displayed total equals distributable amount |
| Holdings valuation | `holdings` | Normalized unit price × dated quantity; valuation change not income; stale/unsupported marked |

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
| AI permission denied / stale proposal / cross-profile request | Reject without outbound forbidden content or mutation; revalidate at apply time |
| Profile switch with in-flight request | Cancel/isolate; prevent previous-profile mutation or conversation leakage |
| Market provider timeout/invalid payload/rate limit | Respect backoff/timeouts/cancellation; warn stale/partial; retain valid cache |
| Unsupported/stale holding price | Mark visibly; incomplete capital; no fabricated intraday data |
| Errors generally | State what failed, whether data was saved, and how to proceed |

## 9. Migration and portability paths

- **Profile format versioning**: version mapping pins algorithms, encoding, KDF params; unsupported input rejected without overwrite; migration must preserve last valid file and rollback on failure.
- **Password rotation**: rewrap DEK with fresh salt/wrapping nonce; payload ciphertext unchanged unless re-encrypted; fresh data nonce per new payload encryption. Rewrapping cannot revoke a stolen DEK; older copies still accept earlier passwords.
- **Cross-OS move**: one portable file opened by the compatible app, file path, and password; device-specific paths/credentials in settings are revalidated; profile portability is Q-compatible and tested across Windows/Linux.
- **Plan copy**: retain native values; refresh saved base equivalents using rate available at save time; allocations inherit independently.
- **Category rename/archive**: stable IDs survive renames; archived referenced items remain resolvable in history and excluded from new suggestions; different parents may each have an Other child.
- **Backups**: monthly automatic copies per profile; restore separately from current file; earlier backup accepts password used when made.
- **Loss/compromise recovery vs routine rotation**: distinguish them; no server reset, secret backdoor, hardware binding, compulsory keyfile, or promised recovery. An unlocked session/compromised OS/rollback to valid old file have different risks and must be documented to users.

## 10. Testing strategy

- **B0 actual**: Vitest/jsdom blank-root tests (6 tests) verify one empty mounted `main[data-testid="cheapapp-blank-root"]`, no starter content/controls/media/text, missing-mount detection, visible-child detection, visible-text detection, and loud failure when `#root` is missing. Native smoke procedure exists under `tests/native/README.md`; Linux hosts pending.
- **Planned capability tests** are to be specified in each change's `tasks.md` and delta spec scenarios. Nine changes (45 required artifacts) have authored specs with named scenarios; implementation tasks and tests remain planned/executed nowhere for M1. See [traceability.md](traceability.md).
- Test placement: frontend unit tests under `tests/unit/`; native smoke instructions/scripts under `tests/native/`.
- Tests must be non-vacuous, use synthetic data only, cover normal/failure/boundary paths, and distinguish planned scenarios from executed evidence.
- State actual OS coverage; DOM tests do not prove native behavior.
