# Tasks: add-budget-summary

All tasks are planned M1c work and remain unchecked. No Budget Summary code or M1 tests exist during Phase 5 documentation reconciliation.

## 1. Actual delta, planned comparison, and advisory boundary

- [ ] 1.1 Derive actual delta from complete actual income minus complete actual expenses in the labeled reporting currency; show planned delta from Planning as comparison only and never as spendable funds.
- [ ] 1.2 Verify complete actual totals and planned comparison are displayed separately with month/currency labels and completeness status.
- [ ] 1.3 Verify Summary never transfers money, creates postings, changes account balances/observations/holdings, mutates Statement, or edits plan targets; recommended amounts are advisory only.

## 2. Monthly allocation shares and inheritance

- [ ] 2.1 Define monthly allocation-share records by profile, `YYYY-MM`, and destination account stable ID with exact decimal shares from 0 through 100; reject nonnumeric/out-of-range input while preserving prior values.
- [ ] 2.2 Validate complete allocation as exactly 100%; allow incomplete drafts below 100% while disabling final recommendations; mark unavailable destination accounts incomplete.
- [ ] 2.3 Verify share inheritance from the previous calendar month is independent of plan copy/blank amounts and that editing one month's shares never changes another month.
- [ ] 2.4 Verify A06 99% draft cannot finalize and displays no final recommended amounts; verify 35/25/20/0/10/10 including a zero share is complete at 100% and lists the zero-share account with zero top-up.
- [ ] 2.5 Verify a newly created eligible destination account enters current and later-month allocations at 0% without changing existing percentages, recommendations, or the complete 100% total, and that zero-share accounts are never silently dropped.

## 3. Recommendations and deterministic minor-unit conservation

- [ ] 3.1 Implement recommendation formula `max(0, actual delta) * share / 100` per account; verify A05 actual income 50,000, expenses 38,000, shares 35/25/20/0/10/10 recommend 4,200/3,000/2,400/0/1,200/1,200 with no transfers.
- [ ] 3.2 Verify A06 actual expenses exceeding income produce all-zero recommendations even with a positive plan; verify zero actual delta also produces zero recommendations.
- [ ] 3.3 Implement deterministic remainder allocation: start from once-rounded distributable actual delta, floor each positive unrounded share to minor units, assign leftover units by largest fractional remainder, and tie-break by stable account ID; verify sums equal the distributable delta.
- [ ] 3.4 Verify RUB 100.01 with shares 33.33/33.33/33.34 gives 33.33/33.33/33.35 summing 100.01; verify RUB 0.01 split 50/50 assigns 0.01 to the lower stable account ID and 0.00 to the other, summing 0.01.
- [ ] 3.5 Verify zero/negative delta produces no negative minor-unit allocation; final recommendations are disabled when shares are incomplete or over 100%.

## 4. Reserve selection and primary coverage

- [ ] 4.1 Implement individually selected reserve accounts by stable account ID independent of total capital and allocation accounts; verify selecting/deselecting never changes capital, account values, Statement, or allocations.
- [ ] 4.2 Verify reserve capital uses only selected accounts with complete signed values; unselected accounts remain in total capital but not reserve capital; no selection shows not-selected state rather than invented zero.
- [ ] 4.3 Implement primary coverage as selected reserve capital at the relevant labeled valuation date divided by selected-month complete actual expenses; verify A10 120,000 reserve with selected month 50,000 expenses yields 2.4 months.
- [ ] 4.4 Verify confirmed zero selected-month expenses display "No expenses" without infinite/zero-month fabrication; pending selected-month expenses mark primary coverage incomplete while 120,000 RUB known reserves remain visible and never zero or "No expenses"; pending income alone leaves primary coverage at 2.4 months while actual delta is incomplete and recommendations are unavailable.

## 5. Secondary coverage and incomplete/untracked history

- [ ] 5.1 Implement secondary coverage using average actual expenses for the three calendar months ending at the accepted selected-period anchor (DEC-014/IR-002): the selected month if closed, otherwise the most recent closed month before it; verify closed March viewed after April closed with January through March expenses 30,000/40,000/50,000 RUB and 120,000 RUB reserves yields 40,000 average and 3 months, and April expenses 60,000 do not change it.
- [ ] 5.2 Verify fewer than three tracked closed months shows the available closed-month count and labels the average from available months, never dividing by invented months; verify zero tracked closed months hides the average and shows count 0.
- [ ] 5.3 Verify untracked/missing months are never counted as observed zero-spend months; a confirmed zero average across tracked closed months displays "No expenses" without division by zero.
- [ ] 5.4 Verify missing reserve capital marks coverage unavailable/incomplete while complete actual delta and recommendations remain usable; pending income alone leaves complete coverage valid; pending selected-month expenses make primary coverage incomplete with known reserves visible; pending historical-window expenses make secondary coverage incomplete while valid primary coverage remains 2.4 months; never show zero or "No expenses" for missing data.
- [ ] 5.5 Verify an open selected month anchors the historical average to the most recent closed month preceding it under DEC-014/IR-002: with December through February expenses 50,000/30,000/40,000 RUB and open March selected, 120,000 RUB reserves give a 40,000 RUB average and 3 months while open March expenses are excluded.

## 6. Pending conversions, rounding reconciliation, and review

- [ ] 6.1 Verify invalid rate input is rejected before save while valid saved rows with pending conversions are excluded from complete actual totals; RUB 10,000 income plus pending USD 100 expense shows a known partial with incomplete status and no final surplus or recommendation.
- [ ] 6.2 Verify resolving the pending row with manual RUB 90 per USD recomputes expense RUB 9,000 and actual delta RUB 1,000 once, refreshes Summary once, and changes no account balance or row identity.
- [ ] 6.3 Verify aggregate rounding agreement: RUB 200 income and two USD 1 expenses at RUB 90.125 each display RUB 90.13 per row but aggregate to RUB 180.25 expense and RUB 19.75 actual delta/distributable, agree with Statement, Planning, and Dashboard, reconcile recommendations from 19.75, and explain the one-kopeck row-sum difference.
- [ ] 6.4 Verify derived summary projections invalidate and recompute after actual, plan, share, reserve-selection, rate, or display changes without duplicating records or mutating source data.
- [ ] 6.5 Test profile-switch cancellation for pending share/selection writes and derived calculations so late operations cannot mutate another profile.
- [ ] 6.6 Expose share/recommended-amount pairs, currencies, labels, and completeness for Planning's half-width allocation editor; verify percentages group with matching recommendations and long localized labels wrap without altering values, overlap, or page-wide overflow.
- [ ] 6.7 Verify the adjacent Planning Support slot never changes allocation shares, recommendations, actual delta, or coverage; no placeholder appears when Support is ineligible or disabled, and Budget Summary implements no support URLs, payment links, or share square.
- [ ] 6.8 Update traceability, roadmap, memory, and project documentation with actual implementation and test evidence when work begins; do not mark planned scenarios as executed.
- [ ] 6.9 Run strict OpenSpec validation for this change and rerun global validation after edits.
- [ ] 6.10 Stop for human review before implementation, staging, committing, pushing, or archiving.
