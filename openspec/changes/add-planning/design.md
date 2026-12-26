# Design: add-planning

## Context

Planning compares what the user intended for a calendar month with what actually happened in Statement. It owns month-keyed plans, target limits, snapshot copying, automatic closure, the closed-month warning contract, and derived plan-versus-actual reporting. Statement owns actual rows, account links, and intentional row actions; Categories owns category IDs; Currencies owns conversions and rounding; Budget Summary owns allocation shares and recommendations; Dashboard displays overrun attention items on Home. B0 has no Planning UI or domain module.

## Goals / Non-Goals

**Goals:**

- Use unambiguous `YYYY-MM` keys so same month names in different years never collide.
- Support blank, copy-previous-plan, and copy-previous-actuals snapshots that remain fully independent.
- Compare plans and actuals by category with optional subcategory detail and no double counting.
- Render missing limits distinctly from intentional zero limits and prevent unused-limit carryover.
- Freeze plan currencies/equivalent facts and compare actuals using transaction-date conversions.
- Close months automatically, warn before intentional row changes affecting closed months, and recalculate affected reports.
- Compute overrun status for Home without blocking real expenses or showing alert banners elsewhere.

**Non-Goals:**

- No automatic Statement rows, account observations, or automatic transactions created by plans or closure; intentional row actions stay Statement-owned and follow Planning's closed-month warning contract.
- No allocation-share editing or recommendation formula; `budget-summary` owns those and reserve coverage.
- No rewriting copied plans or source months during closure or an intentional row action.
- No layout customization, AI forecasting, or implementation during this documentation phase.

## Decisions

- **Year-month identity**: A plan record is keyed by profile ID plus a complete `YYYY-MM` year-month string derived from a real calendar year and month. All navigation, comparisons, and corrections use that key, never month-name text. Month/year navigation can reach past and future periods; opening an absent month offers an explicit blank plan or copy source rather than inventing targets.
- **Plan source snapshots**: Every plan has a new stable ID, `year_month`, selected currency, optional source metadata (`blank`, `copied_plan` with source month, `copied_actuals` with source month), timestamps, category targets, frozen base equivalents, and a close state. Edits to a source or copy never propagate to the other after creation. Copying does not alter Statement rows or source targets.
- **Blank plan**: A blank plan starts with missing target amounts (no limits set), no copied actual targets, and no unused amounts. It may inherit allocation shares via Budget Summary independently, but Planning stores no share logic. Actuals still compare against Statement for that month; missing limits show as not set, not as zero.
- **Copy previous plan**: Copies the previous calendar month's target amounts, category/subcategory references, selected currency, and optional child breakdown into a new independent snapshot. Base equivalents are recomputed at copy save time using current save-time rate facts and recorded with policy version; the original plan's frozen equivalent remains unchanged. Allocation shares inherit independently through Budget Summary, not as copied amounts. Unused limits are never added to copied targets.
- **Copy previous actuals**: Aggregates the previous calendar month's Statement actual income and expenses by category/subcategory IDs, converts them into the plan's selected currency using each transaction's dated conversion facts, and writes them as independent draft target amounts with source `copied_actuals`. It never edits Statement. Pending prior conversions are not treated as zero: affected copied targets remain visibly incomplete until the user resolves the source conversion or edits the target explicitly. If prior actuals contain archived category IDs, they remain displayable as archived references; new target editing requires active categories.
- **Parent Auto-follow and explicit override (R5.1)**: Targets are stored per category ID with optional child targets under that parent. A parent target is in Auto mode by default and equals the sum of present child targets; no child targets remain missing rather than zero and never create a zero parent. Setting an explicit parent target switches only that parent to override mode and persists through child edits and plan copies until the user restores Auto. Restoring Auto immediately derives the parent from present children without changing any child target. The parent target remains the authoritative overall limit; children consume it and never add to totals; an unallocated figure is `parent target - sum(child targets)` when the parent target is set. Entering child targets when the parent target is missing does not invent a zero parent beyond Auto derivation. Editing an explicit override below the sum of children calls out the over-allocation immediately (for example `12,000` of children against a `10,000` override) while preserving the parent value and marking the draft inconsistent until resolved or explicitly left with a callout. Planning totals count each parent target once; child rows are breakdown only. Actual roll-up counts each Statement row once using its assigned category/subcategory IDs.
- **Missing versus intentional zero**: A missing target means no limit is set for that category/month; it is not zero and does not trigger overrun. An intentional target of `0` is a real limit: positive actual spending overruns it. Missing limits, zero limits, and zero actuals must be labeled distinctly in views and charts. Only set targets with complete actuals can produce a definitive overrun or remaining amount.
- **No carryover (Q10)**: Unused limits never roll into the next month through any path: automatic transition, copy previous plan, or copy previous actuals. Next month's targets come only from its explicit source. Unspent income is already reflected by actual delta, not by increasing a future limit.
- **Currency and frozen facts**: Each plan retains its selected currency and native target amounts. Saving a plan freezes a base equivalent using Currencies rate facts available at save time, recording source, effective date, and policy version. Actual comparison uses the plan's selected currency and transaction-date conversion facts, not current display currency. Changing display currency alters views only. Copying a plan refreshes base equivalents at copy save time without changing native targets or the original plan's frozen facts. Already rounded display values are never reconverted. Pending State follows Currencies: invalid input is rejected, while saved valid actuals with unresolved conversions are excluded from complete totals and visibly marked incomplete.
- **Aggregate rounding agreement (R4)**: Planning computes totals and actual deltas from exact unrounded original amounts and dated rate facts, rounding once at the final target boundary under the Currencies policy (`currency-policy-v1` engineering default). It never sums rounded displayed rows. For a RUB month with two USD 1 expenses at RUB 90.125 each, rows display RUB 90.13 while combined expense is RUB 180.25 (not RUB 180.26); with RUB 200 income, distributable actual delta is RUB 19.75. Planning must agree with Statement, Budget Summary, and Dashboard and visibly explain any one-kopeck difference from displayed row sums.
- **Pending conversion consumer contract (R3)**: A month with RUB 10,000 complete income and a valid USD 100 expense pending conversion shows known income subtotal RUB 10,000 with incomplete expense and actual delta. Planning must not present RUB 10,000 as final surplus, final delta, or an allocation basis, and must not trigger definitive overrun warnings from partial actuals. When an explicit valid RUB 90 per USD rate resolves the row, Planning recomputes expense as RUB 9,000 and actual delta as RUB 1,000 once, within a single refresh cycle, with no duplicate row or account mutation. Planning consumes the shared conversion-resolution event rather than polling or rewriting Statement.
- **Month closure**: A month closes automatically on the first day of the next calendar month: January closes on February 1, December closes on January 1 of the next year, and reopening the app later closes all elapsed prior months. Closure is derived and persisted as closed state (`closed_at`, automatic source); it requires no background scheduler. The current month stays open. Time-zone handling for the boundary remains OQ-004 and must not shift stored calendar month keys silently.
- **Closed-month row actions and warnings (Q01)**: Automatic month closure and summary recalculation MUST NOT create, edit, or delete Statement rows or mutate account observations. Users retain supported intentional actions: adding a missed expense, editing, deleting, duplicating, changing dates (moving), undoing, and importing through future `add-data-exchange`. Before saving a write that creates, changes, or removes a row in a closed month, Statement consults Planning's closed status and shows a warning; changing a date checks both source and destination months. A batch shows one confirmation naming every affected closed month. Cancellation leaves rows, account observations, copied plans, and derived results unchanged. Confirmation applies only the requested changes, updates Statement normally, and recalculates affected Planning, Budget Summary, and Dashboard results once, while account observations and independent copied plans keep their values. Future import must use this same preview/confirmation path; import formats remain owned by `add-data-exchange` and are not populated here.
- **Overrun status and Home-only alerts (A08, R5.1)**: Planning computes overrun status (`actual spending > set plan target`) for each set category target using complete actuals in the plan comparison currency. Alert banners are exposed to Dashboard/Home only. Planning, Statement, Accounts, and other screens must not show budget-overrun alert banners, and overrun must not block expense validation or save or automatically move/reassign targets. Planning may use subtle inline colors on expense status for warning or over-limit and success for above-plan income, with neutral accent otherwise, always paired with text or icon so color is not the only cue. For example, spending 6,000 against a 5,000 limit saves normally and produces an overrun item only on Home. Editing-time child over-allocation callouts are a separate target-editing warning, not an actual overrun alert.
- **Single-scroll R5.1 Planning page and four pies**: Planning is one vertically scrollable destination rather than nested page scrolls. Income and expense each have a table with expandable subcategories, unobtrusive editable inputs, and totals below the tables. There is no separate plan-minus-actual column; category differences appear on hover or focus with labels and remain available to keyboard and assistive technology. Four independent pie charts show income plan, income actual, expense plan, and expense actual. Each drills into subcategory detail and returns with Back restoring that chart and focus. Empty or zero data shows an explicit empty state without fabricated slices; one category renders a valid single-slice chart; unmatched parent or child amounts remain labeled without invented categories.
- **Allocation editor layout and adjacent Support slot (R5.1)**: Budget Summary owns allocation percentages, recommendations, and coverage arithmetic; Planning renders that editor in a half-width lower panel. Each account row groups its percentage input with the matching recommended amount, and long localized account labels wrap within their space without overlapping controls or causing page-wide overflow. A cooperating adjacent slot may show an eligible Support banner without displacing or changing totals, tables, pies, percentages, or recommendations. Support owns eligibility, rendered banner content, and height; Planning adds no head heart, share square, or placeholder when support is ineligible, disabled, or hidden. The Dashboard share square remains owned and placed by Dashboard.
- **Support boundary**: `add-support` owns the conditional Planning footer-reminder eligibility, content, and enabling rules based on the current complete actual delta strictly exceeding the immediately previous complete month's complete delta. Planning only exposes complete actual-delta values and completeness flags through documented projections; Planning MUST NOT implement support eligibility, banners, payment links, or network requests in this change.

## Ownership Boundaries

- `planning` owns plan year-month identity, targets, parent Auto/override state, source snapshots, child-limit consumption and over-allocation callouts, missing-versus-zero semantics, no-carryover rules, frozen base equivalents, close state, closed-month warning status, single-scroll plan-versus-actual projections, four-pie drill state, allocation-editor layout, conditional Support slot placement, and Home overrun status.
- `statement` owns actual rows, row validation, account links, intentional row actions, and dated conversion facts. Planning reads aggregates and supplies closed-month status; Statement applies the warning before intentional row writes, and closure never mutates rows.
- `categories` owns category tree IDs, active choices, archive transitions, and label resolution. Planning stores IDs and resolves labels.
- `currencies` owns conversion formula, transaction-date comparison rates, save-time freeze helpers, pending statuses, aggregate rounding policy, and precision.
- `budget-summary` owns monthly allocation percentages, inheritance, recommendations, and reserve coverage arithmetic; Planning consumes and lays out those values in the adjacent panel.
- `dashboard` consumes Home overrun status, current-month spending, plan status, and completeness; it displays overrun attention items and owns the support/share row and share square on Home.
- `support` owns conditional Planning banner eligibility, content, and rendering, including leaving no placeholder when absent; it never alters planning values or owns the Dashboard share square.
- `personalization` supplies localized labels, themes, accessible names, keyboard hints, and fixed shell layout; Planning does not introduce additional navigation or a global add control.
- `profile-storage` encrypts/safely replaces profile payloads; `profiles` supplies session isolation and cancellation. Late writes from a previous profile must be rejected.

## Data Flow

```text
Month/year navigation -> resolve YYYY-MM key
  -> explicit create: blank | copy previous plan | copy previous actuals
  -> independent snapshot with source metadata and frozen base equivalents
  -> user edits category targets / optional children (over-allocation callout)
  -> category resolution (active IDs; archived historical display)
  -> currencies preview/freeze at save; persist encrypted plan

Statement actuals + stored conversion facts/status
  -> aggregate by category/subcategory once (no double count)
  -> compare with plan targets in selected currency at transaction-date facts
  -> plan-versus-actual views, shares, charts, completeness flags
  -> Home overrun status (complete actuals only) and closed status
  -> future Budget Summary / Dashboard consumers

Current date + reopened profile
  -> derive close for elapsed months (month M closes on first day of M+1)
  -> closure/recalculation leaves Statement rows and account observations untouched
  -> intentional Statement add/edit/delete/duplicate/move/undo/import request
  -> check affected source and destination months against Planning closed status
  -> if any closed month: one warning naming all affected months in a batch
  -> cancel -> leave all data unchanged
  -> confirm -> apply only requested Statement changes -> recompute affected results once
  -> account observations and independent copied plans remain unchanged
```

Plan records, close states, and derived comparisons live in the encrypted profile. Rebuildable comparison/chart projections are invalidated after Statement, category, plan, rate, or display changes and are recomputed on demand.

R5.1 Planning page flow:

```text
Plan/actual projections + Budget Summary allocation results
  -> one vertical Planning page: income table, expense table, four pies, totals, allocation panel
  -> category difference on hover/focus (no separate difference column)
  -> pie drill into subcategories -> Back restores chart and focus
  -> Support eligibility (no network request here) -> optional banner beside half-width editor
  -> absent banner leaves no placeholder; totals/tables/pies/percentages/recommendations unchanged
```

## Error Paths and Edge Cases

- Invalid or absent year-month: reject malformed keys; navigation stays on a valid month. Same month name in another year never matches.
- Copying into an existing month: require explicit replacement confirmation and keep prior plan untouched unless confirmed; never merge copies silently.
- Pending conversion in prior actuals or current month: show incomplete subtotal, exclude from complete totals, no final delta/overrun/allocation; resolve with explicit valid rate and recompute once.
- Invalid rate input during preview: reject before save; saved valid rows without a rate remain pending/incomplete and are distinct from invalid input.
- Archived category: historical/copied plan retains resolved archived label; new targets cannot choose archived IDs.
- Over-allocated children or missing parent target: call out editing problem; never add child targets to the parent or overall total.
- Month closure across year boundary or delayed reopen: close every elapsed month; do not create transactions or alter copied plans.
- Closed-month row-action cancellation: leave Statement, account observations, copied plans, and derived results unchanged. Confirmation applies only requested changes and recalculates affected results. Automatic closure and recalculation never create, edit, or delete rows or observations.
- Parent Auto/override edge cases: a blank parent with no children shows missing, not zero; entering children makes an Auto parent equal their sum; an explicit override survives child edits and copies and restoring Auto recomputes from current children without moving child values. An override below the children sum shows the editing over-allocation callout without changing the override or adding children to totals.
- Planning layout edge cases: empty, one-category, unmatched parent/child, or zero data never fabricates pie slices; long localized account labels wrap without overlap or page-wide overflow; an ineligible or hidden support banner leaves the allocation panel and all Plan values usable with no placeholder; support render selection performs no network requests.
- Overrun on a missing limit: no overrun alert; intentional zero limit with positive spend does show Home overrun. Planning inline warning/success colors are subtle, non-banner, and always paired with text or icon cues.
- Profile switch with pending plan save/correction: cancel/isolate and reject late writes so no previous-profile plan or comparison mutates the destination profile.
- Plan delete/archive behavior is not specified by the master; destructive deletion is blocked for referenced/closed history and deferred for implementation review rather than invented here.

## Open Decisions

- **OQ-004 Profile calendar and time-zone policy**: Month keys and full dates are unambiguous calendar values. The exact instant a month closes in the user's time zone remains open and must not shift stored year-month keys or dates.
- **OQ-009 Quote-provider legal terms and coverage**: Affects optional rate fetches used for previews/freezes; manual/cached rates keep Planning usable offline.
- **Plan removal/archival**: Not specified by the master; design preserves historical/copied plans and defers removal UI/retention decisions.
- **Display formatting of unallocated/coverage-like plan figures**: Exact visual formatting remains implementation design; the calculation ownership and no-double-count semantics are fixed here.

## Risks / Trade-offs

- Independent snapshots increase stored data slightly but prevent edits and closure from silently rewriting history.
- Automatic closure derived on open avoids background jobs but requires OQ-004 time-zone review before implementation.
- Allowing intentional closed-month row changes preserves real history but demands visible warnings and consistent recalculation across consumers.
- Missing-versus-zero and partial actual states add UI complexity but prevent false overrun or false final surplus.
- Aggregate rounding can differ by one minor unit from displayed row sums; explicit reconciliation is required to keep Statement, Planning, Budget Summary, and Dashboard trustworthy.
