# Design: add-budget-summary

## Context

Budget Summary turns complete actual income and expenses into an actual delta, compares it with planned delta without treating plan amounts as cash, recommends optional account top-ups from user-assigned shares, and calculates reserve coverage from separately selected accounts. Statement owns actual rows and totals; Planning owns plan targets and planned comparison; Accounts owns account values and completeness; Currencies owns dated conversions, precision, and pending/resolution semantics. Budget Summary owns the summary projection, allocation shares, recommendation arithmetic, reserve selection meaning, and coverage calculations. B0 has no Summary UI or domain module.

## Goals / Non-Goals

**Goals:**

- Distinguish actual delta from planned delta and use only complete actual delta for recommendations.
- Keep allocation shares editable and inherited per month, requiring exactly 100% for final recommendations.
- Recommend top-ups with deterministic minor-unit conservation and zero amounts on deficits.
- Select reserve accounts independently of total capital and compute primary and three-closed-month coverage honestly.
- Handle zero denominators, less history, untracked months, missing reserve capital, pending conversions, and aggregate rounding consistently.

**Non-Goals:**

- No automatic transfers, account postings, balance adjustments, or reserve capital movement.
- No plan/category editing, month closure, or actual row creation.
- No asset-market forecasting, AI recommendations, support banners, or dashboard implementation.
- No duplicate conversion, valuation, or account calculation formulas; consume owning capability outputs.

## Decisions

- **Actual and planned delta**: `actual delta = complete actual income - complete actual expenses` for the relevant month/profile reporting context, using Currencies aggregate conversion facts and the active reporting/display currency (or plan comparison currency when displaying plan comparison context; the delta and recommendations always label their currency). `planned delta = planned income - planned expenses` is supplied/compared through Planning and is informational only. Planned delta never adds to spendable funds, never offsets a negative actual delta, and never changes recommendation inputs.
- **Monthly allocation shares**: Shares are stored per profile, `YYYY-MM` month, and destination account stable ID. Each share is an exact decimal percentage from 0 through 100. A complete allocation requires the shares to total exactly 100; incomplete drafts below 100 are allowed, while values above 100 or nonnumeric/out-of-range input are rejected or kept invalid without enabling recommendations. Shares inherit from the previous calendar month independently of whether the next month's plan is blank, copied, or copied from actuals; editing one month's shares never edits another month's. Destination accounts are stable account IDs; unavailable destination accounts mark the share incomplete rather than silently dropping them. When a newly created eligible destination account appears, it enters current and later-month allocations at `0%` without changing existing percentages or recommendations, preserving an already complete `100%` allocation.
- **Recommendation formula and advisory boundary**: For each destination account, `recommended = max(0, actual delta) * share / 100`. When actual delta is zero or negative, all account recommendations are zero. Unspent funds already affect actual delta; there is no separate sweep or carryover. Recommendations are suggested amounts only: they never transfer money, create postings, change account observations/holdings, rewrite Statement, or mutate plan targets. Every recommendation shows its month, currency, source actual delta, share, and completeness status.
- **Deterministic minor-unit conservation (R4)**: Recommendations begin from the once-rounded distributable actual delta (an aggregate computed from exact unrounded facts and rounded once under `currency-policy-v1`, an engineering default). For each positive account, compute the exact unrounded share, floor it to the target currency's minor unit, then assign the remaining minor units in descending fractional remainder order with stable account ID ascending as the tie-breaker. The sum of final recommendations must equal the distributable actual delta when shares total exactly 100% and actual delta is positive; no rounding rule may create or lose a minor unit. Excess shares (>100) or incomplete shares (<100) never produce final recommendations. Example: RUB 100.01 with shares 33.33/33.33/33.34 gives floors 33.33/33.33/33.34, leftover 0.01 goes to the largest fractional remainder (the 33.34 account), yielding 33.33/33.33/33.35, summing to 100.01. With RUB 0.01 split 50/50, equal remainders are broken by stable account ID so one gets RUB 0.01 and the other RUB 0.00.
- **Aggregate rounding agreement**: Summary uses the exact aggregate actual income/expense totals from Statement/Currencies, not sums of displayed rounded rows. For RUB 200 income and two USD 1 expenses at RUB 90.125 per USD, rows display RUB 90.13 each while combined expense is RUB 180.25 (not RUB 180.26) and actual delta/distributable is RUB 19.75. Summary must agree with Statement, Planning, and Dashboard on these values and visibly explain the one-kopeck difference from row displays. Recommendations allocate from the once-rounded RUB 19.75.
- **Pending conversions and resolution (R3)**: A valid saved row with a pending/incomplete conversion is excluded from complete actual totals; an invalid supplied rate input is rejected before save. Known partial totals (for example RUB 10,000 income with a valid USD 100 expense pending) must display the known subtotal with explicit incomplete status and must not become final actual delta, final surplus, or recommendation basis. When the row resolves via an explicit valid manual rate (for example RUB 90 per USD), Summary refreshes once: expense RUB 9,000, actual delta RUB 1,000, and recommendations recomputed once, with no duplicate row or account mutation. Summary consumes the shared resolution event and never rewrites Statement.
- **Reserve-account selection (Q02)**: Reserve accounts are individually selected by stable account ID and remain independent from total capital and allocation destination accounts. Reading or changing reserve selection never changes account values, net worth, capital, Statement, or allocations. Reserve capital sums only complete signed Account values for selected accounts (Accounts owns valuation, credit debt, and completeness). Missing, unknown, stale, or unsupported selected-account values mark reserve coverage incomplete rather than zero. If no reserve accounts are selected, reserve capital is not selected/undefined and coverage shows that state rather than inventing zero capital.
- **Primary coverage**: Primary coverage = selected reserve capital at the relevant valuation date divided by the selected month's complete actual expenses. The selected month may be a closed or current month; the relevant date is the selected month's period end when closed or the latest complete valuation date for the current/open month, always labeled. A confirmed zero selected-month expense total displays "No expenses" for primary coverage, not infinity or a fabricated number. Missing or incomplete selected-month expenses or reserve capital make primary coverage incomplete rather than "No expenses" or zero. Known reserve capital remains visible when selected-month expenses are incomplete. Coverage completeness depends on reserve capital and selected-month expenses, not on income completeness: pending income alone leaves primary coverage valid while actual delta and recommendations are incomplete.
- **Secondary coverage and accepted selected-period anchor (Q03; DEC-014/IR-002)**: Secondary coverage = selected reserve capital divided by average monthly actual expenses for the three calendar months ending at the accepted selected-period anchor: the selected month if that month is closed, otherwise the most recent closed month preceding the selected month. This anchor is owner-accepted through DEC-014/IR-002. Q03 fixes the three-month average and zero handling. Viewing closed March after April has closed uses January through March: expenses of 30,000, 40,000, and 50,000 RUB average 40,000 RUB, and 120,000 RUB reserves yield 3 months; April expenses cannot change this result. Selecting open March anchors to closed February and averages December through February. With fewer than three tracked closed months in that window, but at least one, the engineering default shows the count of available closed months and computes/labels the average from available closed months rather than inventing missing months. When no closed month is tracked, the average is hidden and the count (0) is shown. Untracked months are never counted as observed zero-spend months. A confirmed zero average across tracked closed months displays "No expenses." Pending conversions in a window month make that month's expense total incomplete; affected secondary coverage is incomplete rather than averaged with a zero or omitted silently, while valid primary coverage based on complete selected-month expenses remains visible.
- **Missing reserve and expense completeness independence**: Missing reserve capital makes coverage unavailable/incomplete without blocking complete actual delta or recommendations based on complete shares. Pending income alone does not invalidate coverage. Pending selected-month expenses make primary coverage incomplete while known reserve capital remains visible; pending historical-window expenses make only secondary coverage incomplete when selected-month expenses are complete. Missing expense history is never shown as zero or "No expenses."
- **Planning allocation-panel presentation boundary (R5.1)**: Budget Summary owns shares, recommended amounts, completeness, currencies, and coverage values. Planning renders them in its half-width lower allocation editor, grouping each account's percentage input with its matching recommended amount and wrapping long localized account labels without overlap or page-wide overflow; layout and visual focus belong to Planning, not a second calculation path. An eligible Support banner may occupy the cooperating adjacent slot without displacing or changing Summary values, and an absent banner leaves no placeholder. Budget Summary renders no Support banner, payment URL, share square, or Home overrun alert.
- **Ownership and recomputation**: Summary projections are rebuildable derived data invalidated by Statement, Planning, account valuation, reserve-selection, share, currency, or display changes. Profile switches cancel/isolate pending writes and late results so prior-profile data cannot mutate the destination profile.

## Ownership Boundaries

- `budget-summary` owns monthly allocation-share meaning, inheritance/validation, recommended top-up arithmetic and deterministic remainder allocation, reserve-account selection semantics, primary/secondary coverage calculations, and summary-level completeness.
- `statement` owns actual rows, actual income/expense aggregation, and pending conversion status; never modified by Summary.
- `planning` owns plan targets, planned delta comparison, and the half-width allocation-editor layout that displays Summary percentages and recommendations; Summary consumes comparison values and never edits plans or recommendation arithmetic.
- `accounts` owns account IDs (including new eligible account creation), values, signed net worth, valuations, and completeness; reserve selection only references IDs and reads values.
- `currencies` owns conversion facts, precision, single aggregate rounding boundary, and pending/resolution events.
- `dashboard` displays summary values, recommendations, coverage, and completeness; owns Home overrun presentation and the support/share row/share square, and does not recompute formulas.
- `support` owns conditional banner eligibility, content, height, and absence; no Support URLs or banner calculations live in Budget Summary.
- `personalization` supplies localized labels, themes, accessible names, input grouping, and fixed shell context without changing calculations.
- `profile-storage` encrypts shares/selection/projections safely; `profiles` owns session isolation and cancellation.

## Data Flow

```text
Complete actual income/expenses (Statement + Currencies aggregate facts)
  -> actual delta = income - expenses (nullable/incomplete if pending)
Planned comparison (Planning)
  -> planned delta (comparison only)

Monthly allocation shares (editable, inherited independently; new accounts enter at 0%)
  -> validate 0..100 and total exactly 100 for final
  -> recommendation = max(0, actual delta) * share / 100 per account
  -> floor shares, distribute leftover minor units by largest remainder/stable ID
  -> advisory amounts only (no transfers)
  -> Planning half-width editor groups percentage with matching recommendation
  -> optional Support banner in adjacent slot never changes Summary values

Reserve selection (stable account IDs, independent of total capital)
  + Accounts complete values -> selected reserve capital
  + selected-month expenses -> primary coverage (or "No expenses")
  + three calendar months ending at proposed anchor -> secondary coverage (or less-history/No expenses)
  + pending/missing inputs -> incomplete coverage per owning input (reserve, selected month, or history)
```

## Error Paths and Edge Cases

- Actual delta negative or zero: all recommendations are zero; deficit not funded by positive plan.
- Allocation shares incomplete or over 100: draft may persist for incomplete below 100, but final recommendations disabled; reject invalid numeric/range input with clear errors and preserve prior values. A newly created eligible destination account enters current/later allocations at `0%`, does not change existing shares or recommendations, and leaves a complete `100%` allocation complete.
- Shares total exactly 100 including zero-share accounts: zero-share account displays zero recommendation; positive delta still conserved.
- Rounding leftover minor units: never drop or create a unit; largest remainder then stable account ID tie-break; result sum equals distributable delta.
- Pending conversion in actuals: exclude from complete totals, show partial with incomplete status, no final delta/recommendation; resolve once with explicit rate and refresh once. Pending income alone leaves complete reserve coverage valid. Pending selected-month expenses mark primary coverage incomplete while known reserve capital remains visible; pending historical-window expenses mark only secondary coverage incomplete while valid primary coverage remains visible.
- Missing reserve capital or missing selected-month/closed-month expense data: coverage incomplete or unavailable, not zero and not "No expenses"; confirmed zero expenses displays "No expenses."
- No closed months or untracked history: show count of available closed months, hide average when none, never count untracked months as observed zero spending.
- Zero denominator: confirmed zero selected-month or average expenses displays "No expenses" without division by zero or invented infinity.
- Profile switch with pending summary/share/selection write: cancel/isolate and reject late writes; no previous-profile data appears or mutates in the destination profile.
- Destination account unavailable for a share: keep share marked incomplete; do not silently reassign funds or drop a referenced account.

## Open Decisions

- **OQ-004 Profile calendar and time-zone policy**: Coverage date boundaries and month-end selection are calendar-based; exact time-zone instant behavior remains controlled by the profile calendar policy.
- **OQ-009 Quote-provider legal terms and coverage**: Affects optional live rates used for conversions; manual/cached facts keep Summary usable offline.
- **Coverage display precision and visual presentation**: The master fixes examples (2.4 and 3 months) and "No expenses"; exact visual formatting/rounding of coverage month figures is an implementation design detail and must not affect monetary arithmetic.
- **Historical-average anchor (DEC-014/IR-002)**: Secondary coverage anchors on the selected month if closed, otherwise the most recent closed month preceding it, and averages the three calendar months ending there. This anchor is accepted through DEC-014/IR-002; Q03 remains satisfied, while exact closure instant in the user's time zone remains OQ-004.
- **Reserve selection with credit accounts**: Accounts supplies signed complete values; whether a credit account may be chosen as a reserve destination remains a UI/design review detail, not a new valuation rule.

## Risks / Trade-offs

- Advisory recommendations could be mistaken for executed transfers; repeated "suggested only" labels and no write paths mitigate this.
- Deterministic remainder allocation adds calculation complexity but guarantees exact sums and consistent account treatment.
- Untracked and incomplete months require explicit status handling; treating them as zeros would understate average expenses and inflate coverage.
- Reserve coverage and actual delta have independent completeness; coupling them would hide usable recommendations or fabricate reserve capital.
- Aggregate rounding can differ from displayed row sums by one minor unit; cross-module reconciliation and explanation are required.
