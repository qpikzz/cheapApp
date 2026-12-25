# CheapApp product specification

This document records product intent and MVP boundaries from `openspec/CheapApp-Master-Spec.md`. It is authoritative for product understanding, while capability-level behavior lives in the OpenSpec change specifications. Nine changes (`bootstrap-desktop-shell`, `add-profiles`, `add-profile-storage`, `add-backups`, `add-categories`, `add-statement`, `add-accounts`, `add-currencies`, `add-holdings`) are specified and strict-validated; the other 8 proposed changes remain placeholders. Status: **Phases 1–3 documentation complete; nine specifications authored; implementation is not complete.**

## 1. Product identity

CheapApp is an open-source personal budgeting desktop application. Its name plays on the cost of a tool meant to help people save. The application targets Windows and Linux (Arch Linux and Ubuntu priority), works for several people sharing one computer, and keeps financial records under the user's control in independent, portable, encrypted profiles. No server, hosted user account, telemetry, central API key, or mandatory third-party registration is required for basic budgeting.

Two deliverables exist in this repository:

| Boundary | Implement during bootstrap | Document during bootstrap |
|---|---|---|
| B0 bootstrap | One native window with an intentionally blank client area, build tooling, checks, tests, agent workflow, and project documentation | Actual setup, exact versions, verification evidence, and limitations |
| M1 product | No user-facing features | All future MVP capabilities, including edge cases, interfaces, acceptance examples, and dependencies |

**B0 status**: the blank shell, local tooling, and Phase 1 foundation documents exist. Complete change artifacts now exist for `bootstrap-desktop-shell`, `add-profiles`, `add-profile-storage`, `add-backups`, `add-categories`, `add-statement`, `add-accounts`, `add-currencies`, and `add-holdings` (45 required artifacts); the remaining 8 proposed change directories are placeholders. No M1 feature is implemented. The project owner reported manually launching on Windows and observing the expected blank window; automated native/built/offline/resize/close/Linux evidence remains pending.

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

- **At B0**: no welcome page, sidebar, dashboard, profile wizard, demo grid, onboarding, theme switcher, storage engine, quote fetcher, AI integration, or donation banner; no live provider requests; no M1 implementation.
- **Statement**: no separate transfer type, no internal transfers, no automatic drafts, no scheduled recurring entries, no receipt photos, and no split editor. Refunds are separate income rows; mixed purchases require two independent rows.
- **Accounts/holdings**: no trade ledger, cost basis, tax engine, or realized return accounting. A valuation change is not investment income. Holdings accounts accept asset quantities rather than a manually entered portfolio total.
- **Planning**: no unused-limit carryover to another month. Copies are independent snapshots. No automatic budget reassignment.
- **Budget summary**: display suggested amounts only; never transfer money, create postings, or adjust account history.
- **Profile**: no idle logout or OS-lock automatic logout in MVP. No server reset, secret backdoor, hardware binding, compulsory keyfile, or promised recovery.
- **Data exchange**: no universal workbook mapping, arbitrary workbook inference, formula execution, macros, external links, ODS import, or bank-export adapters in MVP. Imports use strict prepared XLSX and CSV templates only.
- **Personalization**: no layout customization or theme editor in MVP. Navigation and layout stay fixed; themes change visual tokens only.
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
| Months of coverage | Primary: selected reserve capital at the relevant date divided by the selected month's actual expenses. Secondary: selected reserve capital divided by average monthly expenses across the last three closed months. |
| Closed month | A month automatically closed on the first day of the following month; edits require a warning and recalculate affected reports. |
| Theme | Visual token set applied per profile. MVP ships Light, Dark, Y2K, Premium, and Cosmos with a fixed layout. |
| Financial band | Optional concept of USD wealth bands distinct from transaction categories; purpose and semantics remain open and must not be used for pricing or targeting. |

## 6. Main workflows

### 6.1 Open and work in a profile

1. Open a profile by file path and enter its password. Reopening always requests the password.
2. Select, create, rename, switch, or manually exit profiles. Closing the application ends access. There is no idle or OS-lock logout in MVP.
3. Switching clears previous UI state and prevents late requests from writing into another profile.
4. A failed unlock exposes no profile contents.
5. Keep theme, category configuration, planning settings, and preferences isolated per profile.

### 6.2 Enter statement rows

1. Use the dense Statement table with keyboard-first entry: Tab advances to the next empty editable cell; Enter validates, commits the row, and starts a new row.
2. Required fields: income or expense type, complete calendar date, category, subcategory, and positive amount. Default currency follows display currency and may be overridden.
3. Optional fields: account reference and comment with user tags. A link never posts to an account.
4. Offer dependent suggestions by type and parent; exclude archived categories from new suggestions.
5. Support create, edit, delete, duplicate, undo, search including comments, filters, sorting, single-month or arbitrary-period views, and blank spare grid cells that never create transactions.
6. Preserve focus; show row-level errors without losing input; handle edits, deletion, and undo under active filters.

### 6.3 Reconcile manual balances

1. Record manual cash balance observations with manual date selection, backdating, and corrections.
2. On date D use the latest observation on or before D; before the first observation the balance is unknown.
3. Recompute affected periods through the next actual observation. Never create statement rows from corrections, and never create synthetic observations for missing dates.
4. Credit debt subtracts from net worth exactly once; unused credit limits never contribute; only credit accounts may have a negative balance.

### 6.4 Review plan versus actual

1. Navigate by month and year, including future periods. Create a blank plan, copy the previous plan, or copy previous actuals as independent snapshots.
2. Plan income and expenses by category with optional subcategory detail. A parent limit may be set without filling every child; children consume the parent limit rather than adding to it.
3. Call out over-allocation at edit time. A missing limit differs from an intentional zero.
4. Close a month automatically on the first day of the next month, including across year boundaries or after reopening later.
5. Allow closed-month edits after a warning; recalculate affected reports; preserve existing copied plans.
6. Show budget overrun alerts only on Home; never block real expenses or automatically reassign budgets.

### 6.5 Decide what to do with surplus

1. Compute actual delta as actual income minus actual expenses.
2. Assign editable monthly percentages to destination accounts; a complete allocation requires exactly 100%.
3. Recommend `max(0, actual delta) × share / 100` per account; show zero on a deficit.
4. Display suggestions only. Never transfer money, create postings, or adjust account history.
5. Show current capital and reserve coverage using only accounts individually selected for the reserve.

### 6.6 Prepare a future month

1. Copy previous plan or actuals into a new month without rolling unused limits forward.
2. Inherit allocation percentages from the previous month independently of copied amounts.
3. Preserve existing copied plans when earlier months are corrected.

### 6.7 Manage settings and personalization

Settings covers profile and password, display currency, categories, backup location and toggle, import/export, market refresh preferences, AI connection and data permissions, style/theme, and support reminders. A profile's theme must not leak into another profile.

### 6.8 Use optional network and AI features

- Market data and AI are optional, directly client-initiated, and disable-able. The budget works without providers.
- Market providers must never receive account quantities, balances, statement rows, filenames, or credentials. Prefer broad requests where feasible; explain metadata visibility; cache locally with freshness; warn on stale or partial data; never replace valid cached values with failures; never fabricate zero prices.
- AI belongs to M1, supports a local LLM endpoint or optional external provider with the user's own key, enforces granular permissions in application code, previews exact before/after changes, requires explicit user confirmation before applying, revalidates permissions/data version/business rules at apply time, and rejects stale, cancelled, or cross-profile proposals without mutation.

## 7. Screen map

MVP uses a fixed desktop layout with six destinations:

| Destination | Primary content and boundaries |
|---|---|
| Home (dashboard) | Capital, period change, current-month spending, planning status, actionable attention items, and the only place budget overrun warnings appear. Separately displays central bank key rate, IMOEX, USD and relevant currency/precious-metal prices, plus distinct MOEX equity and crypto heatmaps with value, period, source, and freshness. Handles unavailable feeds/missing data without hiding personal totals. Themed, non-blocking optional support placement. |
| Statement | Dense desktop table with keyboard entry, create/edit/delete/duplicate/undo, search including comments, filters, sorting, single-month or arbitrary period, dependent suggestions, row-level validation, spare blank cells, and no separate transfer type. |
| Accounts | Total and per-account value, type icons, share, absolute and percentage change for selectable periods (week, month, year), allocation pie and switchable total/account time series (default line chart; candlesticks only with enough genuine observations using chronological OHLC), dated balance observations and holdings asset quantities. |
| Planning | Month/year navigation, plan creation/copy, plan vs actual side by side, charts, breakdown by category/subcategory, shares, monthly totals, editable allocation percentages, month closure status, and conditional support footer only when actual delta is positive and higher than the previous month's actual delta (suppressed if comparison data is missing). |
| AI Chat | Replaces the section sidebar with profile-isolated conversations and provides Back. Includes setup, permission controls, previewed proposals, and confirmation. No silent writes, shell access, or unrestricted file access. |
| Settings | Profile/password, display currency, categories, backup location and toggle, import/export, market refresh preferences, AI connection and data permissions, theme/style, and support reminders with user-initiated disable confirmation. |

The sidebar and navigation layout remain fixed across profiles. At B0 none of these screens is implemented.

## 8. MVP capability catalog (all planned; nine specifications authored, implementation pending)

| # | Capability slug | Summary | Proposed change | Spec file status |
|---|---|---|---|---|
| 7.01 | `profiles` | Independent portable profiles, create/select/open/switch/manual exit, UUID, birth date, base currency, isolated settings, clear UI state on switch | `add-profiles` | Authored and strict-validated; implementation pending |
| 7.02 | `profile-storage` | Versioned encrypted profile encoding, open/save, password change, safe replacement, migration, damaged/unsupported rejection, interruption and concurrent-writer behavior | `add-profile-storage` | Authored and strict-validated; implementation pending |
| 7.03 | `backups` | Optional monthly encrypted backups, last three calendar months, verify before prune, no manual copy deletion, restore safety, storage failure reporting | `add-backups` | Authored and strict-validated; implementation pending |
| 7.04 | `categories` | 3–4 editable parent categories with 3–4 children each, archive referenced items, preserve history, rename keeps ID, duplicate labels under different parents allowed | `add-categories` | Authored and strict-validated; implementation pending |
| 7.05 | `statement` | Dense keyboard table, required/optional fields, dependent suggestions, search/filter/sort/undo, no transfers/recurring/drafts/splits/refunds as separate income | `add-statement` | Authored and strict-validated; implementation pending |
| 7.06 | `accounts` | Five account types, native currency, credit-only negative balance, dated observations, one per day, derivation rules, charts and percentage baselines | `add-accounts` | Authored and strict-validated; implementation pending |
| 7.07 | `holdings` | Brokerage/crypto dated quantities, instruments/quotes, custom assets/manual prices, unit normalization, bonds/bond conventions open, no trade ledger/tax/realized return | `add-holdings` | Authored and strict-validated; implementation pending |
| 7.08 | `currencies` | Supported currencies, base/display/native separation, Bank of Russia rates, manual override, conversion formula, offline cached rates, pending/incomplete results, revaluation rules | `add-currencies` | Authored and strict-validated; implementation pending |
| 7.09 | `planning` | Monthly navigation, blank/copy plan/actuals, independent snapshots, parent/child allocation, over-allocation callout, automatic closure, edit warnings, overrun alerts only on Home | `add-planning` | Pending |
| 7.10 | `budget-summary` | Actual/planned delta, editable shares summing to 100%, suggested top-ups only, reserve selection, primary/secondary coverage, zero denominator and incomplete results | `add-budget-summary` | Pending |
| 7.11 | `market-data` | Optional client-initiated providers (Bank of Russia, MOEX ISS, CoinPaprika), legal/coverage review, no holdings transmission, local cache, rate limits/timeouts/backoff, crypto roster discrepancy kept visible | `add-market-data` | Pending |
| 7.12 | `dashboard` | Fixed layout leading with capital, period change, current spending, planning status, attention items, rates/IMOEX/currencies/metals, MOEX equity and crypto heatmaps, accessible alternatives, stale/unavailable handling | `add-dashboard` | Pending |
| 7.13 | `personalization` | Six fixed destinations, per-profile visual tokens, five complete themes (Light, Dark, Y2K, Premium, Cosmos), accessibility, full Settings coverage | `add-personalization` | Pending |
| 7.14 | `data-exchange` | Strict prepared XLSX/CSV import with sample/templates/validation/preview/cancel/no silent partial import, XLSX export with sheets/plaintext warning/no secrets/no formula execution | `add-data-exchange` | Pending |
| 7.15 | `ai-assistant` | M1 local/optional external provider with user key, granular permissions enforced in code, untrusted output/imported text, previewed edits with explicit confirmation and revalidation, chat retention/key storage open | `add-ai-assistant` | Pending |
| 7.16 | `support` | Optional voluntary contributions in M1, themed non-blocking Home placement and conditional Planning footer, no paid gates/unsolicited messages, user-disabled reminders, payment destination open | `add-support` | Pending |

Each capability requires a proposed change directory `openspec/changes/add-<capability>/` with `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/<capability>/spec.md`. The artifacts for `add-profiles`, `add-profile-storage`, `add-backups`, `add-categories`, `add-statement`, `add-accounts`, `add-holdings`, and `add-currencies` are populated (with B0, nine changes and 45 artifacts); the other 8 M1 capabilities remain placeholders pending later phases.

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
- Coverage history UX: with less than three closed months, show the count of available closed months and hide the average if none; never treat untracked months as observed zero-spend months.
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
3. UI locales (M1e; repository docs remain English).
4. Profile calendar and time-zone policy (M1a).
5. Password policy and KDF calibration (M1a); early 8–64 plus digit/symbol and a later longer-password recommendation were never reconciled.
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
