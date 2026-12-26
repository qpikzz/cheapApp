# Proposal: add-planning

## Why

A monthly budget must preserve history while letting users plan by year and month, copy earlier plans or actuals, and compare plans against real spending without double counting category and subcategory limits. The legacy spreadsheet used month-name text and loose copies that could silently overwrite another year or carry unspent limits forward. CheapApp needs stable year-month plans, independent snapshots, clear missing-versus-zero limits, dated currency facts, automatic closure, warned intentional row changes affecting closed months, and overrun warnings confined to Home. Owner decisions Q01 and Q10 and examples A07-A09 define these boundaries.

## What Changes

- Identify plans by full `YYYY-MM` year-month and profile, with navigation across months and years including future months.
- Create blank plans, copy the previous plan, or copy previous actuals as independent snapshots with source metadata and new identities.
- Store category targets with optional subcategory detail; a parent target defaults to Auto from present child targets, an explicit parent target persists as an override until Auto is restored, children consume the parent without double counting, and missing child targets never become zeros.
- Distinguish missing limits from intentional zero limits, call out editing over-allocation, and prohibit unused-limit carryover.
- Present Planning as one vertically scrollable destination with separate income and expense tables, expandable subcategories, unobtrusive inputs, totals below the tables, no separate plan-minus-actual column with differences revealed on hover or focus, and four independent plan/actual by income/expense pies that drill into subcategories and return with Back without fabricating slices.
- Render the half-width allocation editor with each percentage grouped beside its matching recommended amount, wrapping long account labels without overlap, and a cooperating adjacent Support slot whose banner never displaces totals, tables, pies, percentages, or recommendations; Support owns eligibility and banner content and leaves no placeholder when ineligible or hidden.
- Retain each plan's selected currency and native targets, freeze save-time base equivalents, compare actuals at transaction-date rates, and refresh equivalents only on copies.
- Close months automatically on the first day of the next month across year boundaries and after reopening; closure and recalculation never mutate Statement rows or account observations. Warn before intentional row changes affecting closed months, check source and destination months on date moves, use one confirmation naming all affected closed months for a batch, recalculate affected results, and preserve account observations and copied plans.
- Treat actual delta and overrun status as incomplete while conversions are pending, round aggregates once from exact facts, and surface budget overrun alert banners only on Home without blocking expenses, while Planning may use subtle inline expense warning or over-limit, neutral accent, or above-plan income success colors with a non-color cue.
- Reconcile the R5.1 Planning composition and ownership with Personalization, Budget Summary, Support, and Dashboard while preserving all earlier plan, currency, closure, and warning rules.
- Do not implement UI, domain code, or tests during this Phase 5 documentation update.

## Capabilities

### New Capabilities

- `planning`: Monthly year-month plan identity and navigation, blank and copied plan snapshots, parent Auto/override targets and limits, missing-versus-zero handling, dated currency comparison, automatic closure, warned closed-month row actions, single-scroll plan-versus-actual reporting with drillable pies, allocation-editor layout, Home-only overrun computation, and subtle inline status presentation.

## Non-Goals

- No automatic Statement row creation, deletion, blocking, or automatic recurring plan entries; Statement owns intentional row writes, while `add-data-exchange` import uses the same closing-month warning contract.
- No allocation percentage or recommendation arithmetic ownership and no support eligibility, banner content, payment URLs, or share-square ownership; those belong to `budget-summary`, `add-support`, and `add-dashboard`.
- No automatic budget reassignment, transfers, account balance changes, or reserve coverage calculations; `budget-summary` owns recommendations and coverage.
- No rewriting of copied plans, frozen base equivalents, or unrelated Statement history when a month closes or an intentional row action is confirmed.
- No allocation-share meaning, recommendation arithmetic, or dashboard presentation in this capability; those belong to `budget-summary` and `dashboard`.
- No AI forecasting, manual layout customization, or implementation in this change.

## Dependencies

- Owner decisions Q01 and Q10; acceptance examples A07, A08, and A09; R5.1 Planning reference and selected-period/closed-month rules.
- `add-categories` for stable category/subcategory IDs, active choices, and archived-label resolution.
- `add-statement` for actual income and expense rows, category IDs, dated conversion facts, and intentional add/edit/delete/duplicate/move/undo actions; `add-data-exchange` import must use the same closed-month warning contract without populating import behavior here.
- `add-currencies` for plan selected-currency conversion, save-time frozen equivalents, transaction-date comparison, pending conversion status, and aggregate rounding.
- `add-accounts` for account references and account labels only; Planning does not mutate account observations.
- `add-profile-storage` and `add-profiles` for encrypted persistence and profile isolation.
- `add-budget-summary` supplies allocation percentages, recommendations, and coverage data displayed in the adjacent Planning panel; `add-dashboard` owns the Home-only attention presentation and the independent share square; `add-support` owns any conditional Planning banner eligibility and content, with no banner when ineligible or disabled.
- `add-personalization` supplies language, themes, accessible names and focus, keyboard hints, and fixed shell context; no second sidebar or add control is introduced.
- Open decisions OQ-004 profile calendar/time-zone policy for closure boundaries and OQ-009 provider coverage for optional rate fetches; Support URL policy remains OQ-015.

## Impact

Future M1c implementation adds plan records, snapshot copy commands, parent Auto/override targets, category target projections, month-close state, the closed-month row-action warning contract, single-scroll plan-versus-actual views, four drillable pies, allocation-editor layout, the conditional adjacent Support slot, and derived overrun status. This change updates OpenSpec and project documentation only. Planned tests use synthetic plan, actual, date, allocation, localization, and rate fixtures without live providers, network assets, or real user data.
