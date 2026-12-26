# CheapApp product specification

This document records product intent and MVP boundaries from `openspec/CheapApp-Master-Spec.md`. It is authoritative for product understanding, while capability-level behavior lives in the OpenSpec change specifications. All 18 changes (`bootstrap-desktop-shell`, `add-domain-foundation`, and the 16 `add-*` capability additions) are populated with complete required artifacts (90 artifacts, 196 requirements, and 460 scenarios) and pass strict validation; no placeholder remains. Status: **B0 shell, M1a.1 Rust domain/filesystem foundation, and specification reconciliation are implemented/verified as recorded; human review is pending; product features remain unimplemented.**

## 1. Product identity

CheapApp is an open-source personal budgeting desktop application. Its name plays on the cost of a tool meant to help people save. The application targets Windows and Linux (Arch Linux and Ubuntu priority), works for several people sharing one computer, and keeps financial records under the user's control in independent, portable, encrypted profiles. No server, hosted user account, telemetry, central API key, or mandatory third-party registration is required for basic budgeting.

Two deliverables exist in this repository:

| Boundary | Implement during bootstrap | Document during bootstrap |
|---|---|---|
| B0 bootstrap | One native window with an intentionally blank client area, build tooling, checks, tests, agent workflow, and project documentation | Actual setup, exact versions, verification evidence, and limitations |
| M1 product | No user-facing features | All future MVP capabilities, including edge cases, interfaces, acceptance examples, and dependencies |

**Current status**: the blank shell, local tooling, and foundation documents exist, and M1a.1 adds pure Rust domain/filesystem primitives with 39 passing unit tests. All 18 change directories are populated with the five required artifacts each (90 artifacts total: 196 requirements, 460 scenarios), strict validation passes 18/18, and no placeholder remains. No M1 product feature is implemented and all product implementation tasks remain unchecked; foundation-only tasks are checked in `add-domain-foundation`. The project owner reported manually launching on Windows and observing the expected blank window; automated native/built/offline/resize/close/Linux evidence remains limited as recorded in memory.

## 2. User problem and legacy workflow

The founder currently spends roughly one day closing a spreadsheet month and another preparing the next month. The legacy workbook had five worksheet roles:

| Legacy worksheet | Role | CheapApp intent |
|---|---|---|
| Income | Compare conditional sums of actual income rows against manually entered targets | Query-based plan-vs-actual income reporting without formulas |
| Expenses | Compare conditional sums of actual expense rows against manually entered targets | Query-based plan-vs-actual expense reporting without formulas |
| Statement | Rows with type, month, category, subcategory, amount, and comment | Dense keyboard-oriented statement table with dates, stable category IDs, amounts, optional account link, and searchable comments/tags |
| Accounts | Separate balance observations | Dated manual cash observations and asset quantities per account, independent from statement rows |
| Summary | Actuals vs targets, income minus expenses, capital, months covered, recommended top-ups | Budget summary, reserve coverage metrics, and suggested allocations that never transfer money |

The product must reproduce that reasoning without requiring spreadsheet formulas, copying ranges, or importing the legacy workbook.

### Legacy lessons carried into the product

- Month names without years collide: use full calendar dates for transactions and `YYYY-MM` keys for plans.
- Matching by subcategory text mixes unrelated groups: use stable IDs; labels remain editable display values.
- Copied cell references drift: use query-based projections and explicit source metadata instead of positional formulas.
- Division by zero produces spreadsheet errors: define explicit empty-denominator states such as "No expenses" and incomplete results.
- Keep category labels editable.
- Never copy real user financial data from a demo; use synthetic examples only.
- A transfer from a parent can be income. A transfer between one's own accounts does not belong in the statement.

## 3. Goals

1. Make month-end closing and next-month preparation substantially faster than the spreadsheet workflow.
2. Preserve quick, keyboard-first statement entry with automated calculations and dependent category suggestions.
3. Keep profiles independent and portable so several people can share one computer and a profile can move to another trusted machine with only the compatible app, the profile file, and its password.
4. Keep financial records encrypted at rest under the user's control, with no mandatory server or hosted account.
5. Make plan-vs-actual, capital, reserve coverage, and surplus-allocation recommendations observable and trustworthy.
6. Support manual account balance observations and dated holdings valuations without confusing valuation changes with income or expense.
7. Handle multiple currencies with immutable base currency, reversible display currency, and dated conversion facts.
8. Offer an attractive, accessible desktop experience with five complete theme directions and fixed navigation.
9. Make network services optional, provider-agnostic, and privacy-bounded, including AI with granular permissions and explicit confirmation before any mutation.

## 4. Non-goals and MVP boundaries

The following are explicitly outside B0 and/or the public MVP. They must not be promised as MVP features:

- **Product code status**: no welcome page, sidebar, dashboard, profile wizard, demo grid, onboarding, theme switcher, storage engine, quote fetcher, AI integration, or donation banner exists; no live provider requests; no M1 product feature is implemented (only the M1a.1 Rust foundation modules exist).
- **Statement**: no separate transfer type, no internal transfers, no automatic drafts, no scheduled recurring entries, no receipt photos, and no split editor. Refunds are separate income rows; mixed purchases require two independent rows.
- **Accounts/holdings**: no trade ledger, cost basis, tax engine, or realized return accounting. A valuation change is not investment income. Holdings accounts accept asset quantities rather than a manually entered portfolio total.
- **Planning**: no unused-limit carryover to another month. Copies are independent snapshots. No automatic budget reassignment.
- **Budget summary**: display suggested amounts only; never transfer money, create postings, or adjust account history.
- **Profile**: no idle logout or OS-lock automatic logout in MVP. No server reset, secret backdoor, hardware binding, compulsory keyfile, or promised recovery.
- **Data exchange**: no universal workbook mapping, arbitrary workbook inference, formula execution, macros, external links, ODS import, or bank-export adapters in MVP. Imports use strict prepared XLSX and CSV templates only.
- **Personalization**: no layout customization or arbitrary theme editor in MVP. Navigation and layout stay fixed; themes change visual tokens, and custom accent editing is limited to Light/Dark.
- **Support**: no subscriptions, paid feature gates, unsolicited modals, notifications, or external transmission of financial state.
- **Architecture**: no mandatory server, hosted accounts, telemetry, cloud sync, local HTTP backend, central API key, or SQL database for the agreed portable JSON profile format.
- **Roadmap exclusions**: do not reintroduce explicitly rejected features as promised roadmap items. Possible later work is limited to layout customization, theme editor, mobile client, trade ledger/investment performance, and additional import adapters.

## 5. Vocabulary

| Term | Meaning |
|---|---|
| Profile | Independent encrypted financial file containing one person's data and settings, opened by file path and password. Has a stable UUID distinct from its display name and filename. |
| Base currency | Immutable accounting currency stored in the profile, one of the supported ISO codes. |
| Display currency | Reversible top-level view selection that changes displayed totals and entry defaults without rewriting history. |
| Native currency | Currency attached to a specific object or account. Monetary accounts each have one native currency. |
| Statement row | An income or expense record with full date, category/subcategory IDs, positive original amount, stored conversion facts, optional account reference, comment, and searchable tags. |
| Account | A debit, savings (including deposits), brokerage, crypto, or credit container. Monetary accounts hold dated cash balance observations; holding accounts hold dated asset quantities. |
| Balance observation | A manual cash balance for an account on a calendar date. At most one per account per day; same-day replacement supersedes the prior entry. |
| Holdings account | Brokerage or crypto account tracking instrument identity, dated quantities, quote currency, price, source, quote date, and valuation. |
| Asset / quote | Instrument identity plus dated price/rate facts with provider or custom identity, network where relevant, unit convention, provenance, freshness, and manual overrides. |
| Plan | A monthly budget for a `YYYY-MM` period in a selected currency, with target amounts by category/subcategory ID, source metadata, saved base equivalents, account allocation shares, close status, and corrections. |
| Actual delta | Actual income minus actual expenses for the period. |
| Planned delta | Planned income minus planned expenses; used as a comparison only. |
| Allocation share | Editable monthly percentage assigned to a destination account for surplus recommendations. A complete allocation totals exactly 100%. |
| Recommended top-up | Suggested amount `max(0, actual delta) × share / 100`; displayed only, never transferred. |
| Reserve account | An account individually selected for months-of-coverage calculations, independent from total capital. |
| Months of coverage | Primary: selected reserve capital at the relevant date divided by the selected month's actual expenses. Secondary: selected reserve capital divided by average monthly expenses for the three calendar months ending at the accepted anchor (selected month if closed, otherwise most recent closed month before it; DEC-014/IR-002). |
| Closed month | A month automatically closed on the first day of the following month; closure and recalculation never mutate rows or observations. Intentional row changes affecting it require a warning and recalculate affected reports. |
| Theme | Visual token set applied per profile. MVP ships Light, Dark, Y2K, Premium, and Cosmos together with a fixed layout; custom accent editing applies only to Light/Dark. |
| Financial band | Optional concept of USD wealth bands distinct from transaction categories; purpose and semantics remain open and must not be used for pricing or targeting. |

## 6. Main workflows

### 6.1 Open and work in a profile

1. Open a profile by file path and enter its password. Reopening always requests the password.
2. Select, create, rename, switch, or manually exit profiles. Closing the application ends access. There is no idle or OS-lock logout in MVP.
3. Switching clears previous UI state, decrypted view data, open share previews, suggestion overlays, and other transient surfaces, and prevents late requests from writing into another profile.
4. A failed unlock exposes no profile contents.
5. Keep theme, locale, sidebar state, display currency, map visibility/weighting, support reminders, AI permissions, category configuration, planning settings, and other preferences isolated per profile.

### 6.2 Enter statement rows

1. Use the dense Statement table with keyboard-first entry: Tab advances to the next empty editable cell; Enter validates, commits the row, and starts a new row.
2. Focusing a blank type cell immediately offers Income and Expense. Category, subcategory, and comment matching starts at two trimmed characters, respects active composition and case, deduplicates bounded results, and hides at one character, on Escape, or on blur. Tab accepts only a visibly highlighted suggestion into the current cell and advances without auto-filling other cells.
3. Required fields: income or expense type, complete calendar date, category, subcategory, and positive amount. Default currency follows display currency and may be overridden.
4. Optional fields: account reference and comment with user tags. A link never posts to an account. Comment suggestions use only the active profile's previously saved comments, excluding drafts, the current row's own comment, and other profiles, with no cloud service.
5. Support direct typing, paste, Shift+Tab, Enter, Ctrl/Shift range selection, create, edit, delete, duplicate, undo, search including comments, filters, sorting, single-month or arbitrary-period views, draft duplicate focus return, and blank spare grid cells that never create transactions. Partial drafts never enter totals.
6. Preserve focus; show row-level errors without losing input; handle edits, deletion, and undo under active filters. Large category trees return all compatible active candidates without a fixed category-count cap before the UI bounds display.

### 6.3 Reconcile manual balances

1. Record manual cash balance observations with manual date selection, backdating, and corrections.
2. On date D use the latest observation on or before D; before the first observation the balance is unknown.
3. Recompute affected periods through the next actual observation. Never create statement rows from corrections, and never create synthetic observations for missing dates.
4. Credit debt subtracts from net worth exactly once; unused credit limits never contribute; only credit accounts may have a negative balance.

### 6.4 Review plan versus actual

1. Navigate by month and year, including future periods. Create a blank plan, copy the previous plan, or copy previous actuals as independent snapshots.
2. Plan income and expenses by category with optional subcategory detail. A parent target defaults to Auto from present child targets and becomes an explicit override when set, persisting through child edits and copies until Auto is restored. Missing child targets remain missing rather than zero; children consume the parent limit rather than adding to it.
3. Call out over-allocation at edit time. A missing limit differs from an intentional zero. The Planning page is one vertically scrollable destination with separate income/expense tables, expandable subcategories, unobtrusive inputs, totals below, no separate plan-minus-actual column with differences on hover/focus, and four independent plan/actual by income/expense drillable pies returning with Back; empty or zero data never fabricates slices.
4. Close a month automatically on the first day of the next month, including across year boundaries or after reopening later. Closure and recalculation never mutate Statement rows or account observations.
5. Allow intentional add, edit, delete, duplicate, date-move, import, and undo actions affecting closed months after a warning; check source and destination months on date moves, use one confirmation naming all affected closed months for a batch, leave data unchanged on cancel, and on confirmation recalculate affected reports while preserving account observations and existing copied plans.
6. Show budget overrun alert banners only on Home; Planning may use subtle inline expense warning/over-limit, neutral accent, and above-plan income success colors with non-color cues, never an alert banner, and never blocking expenses or automatically reassigning budgets.
7. Place the half-width allocation editor below with each percentage grouped beside its matching recommended amount and long labels wrapping without overlap; a cooperating adjacent Support slot holds only an eligible banner and leaves no placeholder when unavailable.

### 6.5 Decide what to do with surplus

1. Compute actual delta as actual income minus actual expenses.
2. Assign editable monthly percentages to destination accounts; a complete allocation requires exactly 100%. Newly created eligible destination accounts enter current and later-month allocations at 0% without redistributing existing shares or changing their recommendations.
3. Recommend `max(0, actual delta) × share / 100` per account; show zero on a deficit.
4. Display suggestions only. Never transfer money, create postings, or adjust account history.
5. Show current capital and reserve coverage using only accounts individually selected for the reserve.
6. Keep coverage completeness tied to its reserve and expense inputs: pending income alone does not invalidate complete coverage, pending selected-month expenses make primary coverage incomplete with known reserves visible, pending historical-window expenses make only secondary coverage incomplete, and unavailable reserves leave complete actual delta and recommendations usable. Secondary history uses the accepted selected-period anchor (DEC-014/IR-002): selected month if closed, otherwise the most recent closed month before it.

### 6.6 Prepare a future month

1. Copy previous plan or actuals into a new month without rolling unused limits forward. With January Food target 10,000 RUB and actual spending 8,000 RUB, February is missing when blank, 10,000 RUB after copying the plan, and 8,000 RUB after copying actuals; no mode adds the unused 2,000 RUB.
2. Inherit allocation percentages from the previous month independently of copied amounts.
3. Preserve existing copied plans when earlier months are changed; a later January correction does not silently change a copied February target.

### 6.7 Manage settings and personalization

The fixed shell has six destinations: Home, Statement, Accounts, Planning, AI Chat, and Settings. Navigation is collapsible, the header owns display-currency and theme controls, and AI Chat replaces section navigation with conversation list/New chat/Back. There is no global add control. Settings groups profile/password, currency, categories, backups, import/export, quote refresh, map toggles/weighting, AI, theme/accent/language, and support. Light, Dark, Y2K, Premium, and Cosmos ship together; custom accent editing applies only to Light/Dark, while specialty themes stay independent. Russian and English are supported at launch with immediate switching that preserves user-authored text. Header and Settings display-currency controls share one profile preference and update each other immediately. A profile's theme, locale, sidebar, map, weighting, and other preferences must not leak into another profile.

### 6.8 Use optional network and AI features

- Market data and AI are optional, directly client-initiated, and disable-able. The budget works without providers. Market metrics show value, units, period/effective time, source, retrieval time, delay, and freshness; equity/crypto maps have independent visibility toggles per profile. Verified nine sector families plus Other come from versioned provider mappings, never inferred from index membership; compact equity map shows at most the top four highest-weight eligible equities globally, while expanded view groups sectors and filters. Market Data owns turnover/classification/eligibility/weighting; Holdings supplies local per-equity position-value inputs. Missing required weights exclude entries rather than becoming zero.
- Market providers must never receive account quantities, balances, statement rows, filenames, or credentials. Prefer broad requests where feasible; explain metadata visibility; cache locally with freshness; warn on stale or partial data; never replace valid cached values with failures or fabricate zero prices.
- AI belongs to M1, supports a local LLM endpoint or optional external provider with the user's own key, has no shared CheapApp key or mandatory account, and sends no request when unconfigured. It shows provider and field disclosure before explicit send, enforces granular default-off permissions in application code before context/history/tools/summaries/derived values, keeps keys out of prompts/logs/exports/PNG/conversations, previews exact before/after changes, requires explicit confirmation, revalidates session/permissions/data and record versions/business rules at apply time, rejects stale/cancelled/already-applied/cross-profile proposals without mutation, renders model output inert, and blocks shell or arbitrary filesystem/URL/code tools. Only bounded Market Data tools using public identifiers are allowed.
- Support is optional and disable-able with no paid gates, subscriptions, automatic payments, or unsolicited modals/notifications. Home shows a horizontal support region beside Dashboard's equal-height share square; Planning may show a banner only when the current complete actual delta is positive and strictly exceeds the immediately previous complete month's complete delta and reminders are enabled. Service visibility is independent of reviewed HTTPS destinations; unresolved services never expose invented links. Disabling reminders requires confirmation, cancels without writing, and hides all placements immediately. Rendering does no network request or remote-asset load. OQ-015 remains open.
- Data Exchange imports only prepared XLSX (Transactions sheet) and UTF-8 CSV (`type,date,category,subcategory,amount,currency,account,comment`) locally after strict parsing, normalization, row-level preview, duplicate keep/skip, one closed-month batch confirmation, atomic commit, and cancel cleanup. XLSX export uses readable owner-supplied sheets, warns that the file is unencrypted, excludes secrets, neutralizes formula-like text, and forbids macros/external links. PNG share uses the same allowlisted Dashboard preview snapshot, matches preview exactly, strips metadata, disables empty content, saves locally, and never captures the desktop or uploads. Suggested periods and 1080px are defaults, not fixed policy.

## 7. Screen map

MVP uses a fixed desktop layout with six destinations:

| Destination | Primary content and boundaries |
|---|---|
| Home (dashboard) | Capital and daily-observation plot with week/month/year switching and tooltip, personal income/actual expense/plan/delta/coverage row, current-month spending and plan, planning status, horizontally scrolling attention cards distinguishing projected risk from observed overrun; only Home shows overrun alert banners. Support banner sits beside an equal-height Share square. Shows central bank key rate, IMOEX, USD and relevant currency/precious-metal prices, plus MOEX equity and crypto heatmaps with value, period, source, and freshness. Compact equity map shows at most the top four eligible equities globally; expanded map has nine sector families plus Other and filters. Handles unavailable feeds/missing data without hiding personal totals. |
| Statement | Dense desktop table with keyboard entry, immediate Income/Expense type suggestions, two-character category/subcategory/comment matching, local saved-comment suggestions, create/edit/delete/duplicate/undo, search including comments, filters, sorting, single-month or arbitrary period, dependent suggestions, row-level validation, spare blank cells, and no separate transfer type. |
| Accounts | Total and per-account value, type icons, share, absolute and percentage change for selectable periods (week, month, year), allocation pie and switchable total/account time series (default line chart; candlesticks only with enough genuine observations using chronological OHLC), dated balance observations and holdings asset quantities. |
| Planning | One vertically scrollable destination with month/year navigation, plan creation/copy, separate income/expense tables with expandable subcategories, inline plan-vs-actual differences without a separate column, four independent drillable plan/actual × income/expense pies, totals, half-width allocation editor grouping each share beside its matching amount, month closure status, and an adjacent conditional Support slot only when current complete actual delta is positive and strictly exceeds the immediately previous complete month's complete delta (suppressed if comparison data is missing). No alert banners. |
| AI Chat | Replaces the section sidebar with profile-scoped conversation list, New chat, and Back. Optional local or external configuration with user key, setup, granular default-off permissions, disclosure before send, previewed proposals, explicit confirmation, apply-time revalidation, and retained-chat/key-storage policy still subject to OQ-013/OQ-014. No silent writes, shell access, or unrestricted file access. |
| Settings | Profile/password, shared display currency, categories, backup location and toggle, import/export, market refresh preferences, map visibility and weighting, AI connection and data permissions, theme/accent/language, and support reminders with user-initiated confirmation to disable. |

The sidebar and navigation layout remain fixed across profiles; collapse state is profile-scoped. At B0 none of these screens is implemented.

## 8. MVP capability catalog (all capability specifications authored and strict-validated; product features pending, M1a.1 foundation implemented)

| # | Capability slug | Summary | Proposed change | Spec file status |
|---|---|---|---|---|
| 7.01 | `profiles` | Independent portable profiles, create/select/open/switch/manual exit, UUID, birth date, base currency, isolated settings, clear UI state on switch | `add-profiles` | Authored and strict-validated; implementation pending |
| 7.02 | `profile-storage` | Versioned encrypted profile encoding, open/save, password change, safe replacement, migration, damaged/unsupported rejection, interruption and concurrent-writer behavior | `add-profile-storage` | Authored and strict-validated; implementation pending |
| 7.03 | `backups` | Optional monthly encrypted backups, last three calendar months, verify before prune, no manual copy deletion, restore safety, storage failure reporting | `add-backups` | Authored and strict-validated; implementation pending |
| 7.04 | `categories` | 3–4 editable parent categories with 3–4 children each, archive referenced items, preserve history, rename keeps ID, duplicate labels under different parents allowed | `add-categories` | Authored and strict-validated; implementation pending |
| 7.05 | `statement` | Dense keyboard table, required/optional fields, two-character dependent and saved-comment suggestions, selection/duplicate/undo, search/filter/sort, no transfers/recurring/drafts/splits/refunds as separate income | `add-statement` | Authored and strict-validated; implementation pending |
| 7.06 | `accounts` | Five account types, native currency, credit-only negative balance, dated observations, one per day, derivation rules, charts and percentage baselines | `add-accounts` | Authored and strict-validated; implementation pending |
| 7.07 | `holdings` | Brokerage/crypto dated quantities, instruments/quotes, custom assets/manual prices, unit normalization, bonds/bond conventions open, local per-equity valuations for Market Data maps, no trade ledger/tax/realized return | `add-holdings` | Authored and strict-validated; implementation pending |
| 7.08 | `currencies` | Supported currencies, base/display/native separation, shared header/Settings display preference, Bank of Russia rates, manual override, conversion formula, offline cached rates, pending/incomplete results, revaluation rules | `add-currencies` | Authored and strict-validated; implementation pending |
| 7.09 | `planning` | Monthly navigation, blank/copy plan/actuals, independent snapshots, parent Auto/override targets, over-allocation callout, automatic closure, edit warnings, drillable pies, inline semantic cues, no alert banners | `add-planning` | Authored and strict-validated; implementation pending |
| 7.10 | `budget-summary` | Actual/planned delta, editable shares summing to 100%, zero-share new accounts, suggested top-ups only, reserve selection, primary/secondary coverage using accepted anchor DEC-014, zero denominator and incomplete results | `add-budget-summary` | Authored and strict-validated; implementation pending |
| 7.11 | `market-data` | Optional client-initiated providers (Bank of Russia, MOEX ISS, CoinPaprika), legal/coverage review, verified nine-sector family mapping, no holdings quantities transmitted, local cache, rate limits/timeouts/backoff, independent map visibility/weighting, crypto roster discrepancy kept visible | `add-market-data` | Authored and strict-validated; implementation pending |
| 7.12 | `dashboard` | Fixed Home with daily-observation capital plot, personal income/expense/plan/delta/coverage, horizontal attention cards, equal-height Share square and local sanitized PNG preview, top-four compact equity map and expanded sector filtering, accessible alternatives, stale/unavailable handling | `add-dashboard` | Authored and strict-validated; implementation pending |
| 7.13 | `personalization` | Six fixed destinations, per-profile visual tokens, five complete themes (Light, Dark, Y2K, Premium, Cosmos), Light/Dark-only custom accents with contrast validation, RU/EN launch localization, full Settings coverage | `add-personalization` | Authored and strict-validated; implementation pending |
| 7.14 | `data-exchange` | Strict prepared XLSX/CSV import with sample/templates/validation/preview/cancel/no silent partial import, atomic commit, XLSX export with plaintext warning/no secrets/no formula execution | `add-data-exchange` | Authored and strict-validated; implementation pending |
| 7.15 | `ai-assistant` | M1 local/optional external provider with user key, profile-scoped conversations, stable greeting/hint pools, granular default-off permissions enforced in code, disclosure before send, inert untrusted output, previewed edits with explicit confirmation/revalidation, chat retention/key storage open | `add-ai-assistant` | Authored and strict-validated; implementation pending |
| 7.16 | `support` | Optional voluntary contributions in M1, no paid gates/unsolicited messages, horizontal Home banner with stacked service actions beside Share, Planning slot only on improving complete actual delta, reviewed HTTPS link gating, immediate user-disabled reminders, OQ-015 open | `add-support` | Authored and strict-validated; implementation pending |

Each capability requires a proposed change directory `openspec/changes/add-<capability>/` with `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/<capability>/spec.md`. With `bootstrap-desktop-shell` and `add-domain-foundation`, all 18 populated changes have complete required artifacts: 90 artifacts, 196 requirements, and 460 scenarios are authored and strict-validated. M1a.1 includes the pure Rust domain/filesystem foundation (39 unit tests); no M1 product feature is implemented and all product change tasks remain unchecked.

## 9. Binding owner decisions (Q01–Q20)

Owner decisions are binding product behavior unless the owner changes them. Full IDs and planned mappings are in [traceability.md](traceability.md) and durable rationale is in [memory/decisions.md](../memory/decisions.md).

| ID | Binding outcome | Primary capability |
|---|---|---|
| Q01 | Warn before closed-month edits and recalculate. | `planning` |
| Q02 | Reserve accounts are individually selectable independently from total capital. | `budget-summary` |
| Q03 | Average uses three closed months. Handle zero expenses explicitly. | `budget-summary` |
| Q04 | Start small with 3–4 editable categories and 3–4 children each. | `categories` |
| Q05 | Archive referenced categories to preserve history. | `categories` |
| Q06 | Holdings, current valuation and capital history only. | `holdings` |
| Q07 | Custom assets with manual prices are allowed. | `holdings` |
| Q08 | Subtract actual credit debt once and exclude available limits. | `accounts` |
| Q09 | No recurring entries or automated drafts. Salaries, rents and subscriptions can change. | `statement` |
| Q10 | No unused-limit carryover. The delta already reflects savings. | `planning` |
| Q11 | Monthly encrypted backups, three-month retention, configurable off. | `backups` |
| Q12 | Manual logout and logout on close. No idle or OS-lock automatic logout. | `profiles` |
| Q13 | Settings imports prepared XLSX and CSV only. No universal mapping or direct ODS import. | `data-exchange` |
| Q14 | XLSX export. | `data-exchange` |
| Q15 | Fixed MVP layout. Visual styling through themes. | `personalization` |
| Q16 | Ship all five themes together. | `personalization` |
| Q17 | AI analysis and previewed edits only with confirmation. | `ai-assistant` |
| Q18 | AI belongs to M1. | `ai-assistant` |
| Q19 | Voluntary support belongs to M1 from launch. | `support` |
| Q20 | Windows and Linux with Arch and Ubuntu priority. | `desktop-shell` |

## 10. Engineering recommendations (not owner decisions)

These defaults are proposed for now and remain reversible through review:

- B0 stack: Tauri 2, Rust stable, React, strict TypeScript, Vite, and npm with project-local tooling (DEC-006).
- Backup trigger: once at first successful opening or safe checkpoint of the month, including a session spanning month-end; if offline for months, create only the current snapshot; avoid duplicates on repeated launches.
- Budget allocation UX: allow incomplete drafts but disable final recommendations until shares total 100%.
- Coverage history UX: with fewer than three closed months available in the accepted window, show the count of available closed months and hide the average if none; never treat untracked months as observed zero-spend months.
- Accepted selected-period anchor (DEC-014/IR-002): closed March uses January–March; open April anchors to March; closed April uses February–April.
- Share preview/export UX: keep suggested period choices and 1080px width as defaults, not fixed policy; never zero-fill gaps or infer closing capital from cash flow.
- Chart policy: show debt separately from positive asset slices; label denominators; show unavailable percentages on zero or misleading baselines.
- Statement/account linkage: an optional account reference never posts to the account or changes its observation.
- Bond support: specify nominal value, accrued interest, and percent-of-face pricing convention before supporting bond calculations.
- Data exchange v1 columns: `type,date,category,subcategory,amount,currency,account,comment` with optional fields and defaults consistent with Statement.
- Deterministic allocation: floor unrounded positive shares to minor units and distribute leftover units by largest fractional remainder with a stable ID tie break; verify the displayed total equals the distributable amount.
- Currency precision/rounding default (`currency-policy-v1`, DEC-012): JPY-like zero-minor-digit currencies use 0 minor digits; other supported fiat uses 2; preserve source rate precision and use exact/rational or checked decimal arithmetic with at least 12 fractional intermediate digits; round final target amounts once, half away from zero; store the policy version with converted facts; never use binary floating point.
- Development-only app identifier: `dev.cheapapp.desktop`; version `0.1.0`.

## 11. Open questions

Open product policy is tracked in [memory/known-issues.md](../memory/known-issues.md) as OQ-001 through OQ-015. No open item justifies suppressing the corresponding specification, and unresolved policy must not be silently invented. Open items:

1. Open-source license (pre-release).
2. Release identity and signing (M1e release).
3. UI locales: resolved for launch as Russian and English, with immediate profile-scoped switching; additional locales are not planned.
4. Profile calendar and time-zone policy (M1a): resolved by DEC-023 (automatic OS time zone, UTC technical timestamps, preserved `YYYY-MM-DD` financial dates, local month boundaries, rollback protection); consumer implementation remains pending.
5. Password policy and KDF calibration (M1a): password policy resolved by DEC-023 (12–128 characters, no composition classes, strength indicator, offline common-password blocklist); Argon2id cost calibration remains open before v1 profile files exist.
6. Precise encryption format review and interoperability fixtures (M1a).
7. Optional financial-band semantics (post-MVP unless confirmed; never for pricing/targeting).
8. Backup location portability (M1a).
9. Quote-provider legal terms, redistribution/derived-data rights, and coverage (M1d).
10. Crypto asset roster and identities (M1d); BTC, ETH, GRAM, USDT, BNB, SOL, XRP, TRX, DOGE are primary candidates, earlier discussion mentioned USDC and TON, and GRAM must not be assumed equal to TON.
11. Bond valuation conventions (M1d).
12. Edit and undo limits (M1b).
13. Chat retention and AI credential storage (M1e).
14. First supported AI models and endpoints (M1e).
15. Donation destination and provider (M1e); never invent a payment URL.

## 12. Related documents

- [tech-stack.md](tech-stack.md): versions, commands, platform prerequisites, alternatives, deferred dependencies.
- [architecture.md](architecture.md): module boundaries, data flow, operations vs snapshots, portable format, calculations, failure and migration paths.
- [security.md](security.md): threat model, encryption direction, data lifecycle, backups, permissions, AI boundary, imports, release checks.
- [design-system.md](design-system.md): layout, keyboard behavior, table states, tokens, charts, error/empty states, five theme directions.
- [roadmap.md](roadmap.md): B0 and M1a–M1e sequencing, dependencies, readiness criteria, post-MVP ideas, exclusions.
- [traceability.md](traceability.md): capability inventory, Q01–Q20, A01–A22, B01–B05 with explicit pending mappings.
- [../memory/decisions.md](../memory/decisions.md): durable decisions with rationale.
- [../memory/known-issues.md](../memory/known-issues.md): verification gaps and open questions.
