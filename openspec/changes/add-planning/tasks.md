# Tasks: add-planning

All tasks are planned M1c work and remain unchecked. No Planning code or M1 tests exist during Phase 5 documentation reconciliation.

## 1. Year-month identity and plan snapshots

- [ ] 1.1 Define plan records keyed by profile and full `YYYY-MM`; add validation/navigation tests across adjacent months, year boundaries, and future periods, including same month names in different years.
- [ ] 1.2 Implement blank plan creation with missing target amounts (not zeros), independent stable ID, and `blank` source metadata.
- [ ] 1.3 Implement copy previous plan as a new independent snapshot with source month metadata, copied native targets/child references, refreshed save-time base equivalents, and unchanged original frozen facts.
- [ ] 1.4 Implement copy previous actuals from prior-month Statement aggregates by category/subcategory IDs using transaction-date conversion into plan selected currency; verify no Statement mutation, no double counting, and no pending actual treated as zero; verify A07 January Food plan 10,000 RUB and actual spending 8,000 RUB yields an 8,000 RUB February target with no unused 2,000 RUB added.
- [ ] 1.5 Verify editing or closing either source or copied plan never changes the other; verify copy into an existing month requires explicit replacement without silent merging.

## 2. Category targets, child limits, and missing-versus-zero rules

- [ ] 2.1 Store category targets and optional child subcategory targets; verify parent target remains authoritative, children consume the parent, and totals count each parent limit once rather than adding children.
- [ ] 2.2 Verify optional child breakdown with a set parent and with no children; verify missing parent target does not infer a limit from child entries.
- [ ] 2.3 Implement actual roll-up by category/subcategory IDs so each Statement row counts once in parent and child detail without double counting.
- [ ] 2.4 Verify missing target differs from intentional zero: no-limit state never triggers overrun; a zero limit with positive spending does; labels and visual states distinguish missing, zero target, zero actual, and set target.
- [ ] 2.5 Call out child over-allocation while editing (for example 12,000 children against a 10,000 parent) without altering parent limit or overall total.
- [ ] 2.6 Verify Q10/A07 with January Food plan 10,000 RUB, children 4,000/3,000/1,000, actual spending 8,000 RUB, and unallocated 2,000: February blank leaves the target missing distinct from explicit zero, copy January plan gives 10,000 RUB, copy January actuals gives 8,000 RUB, and no mode adds the unused 2,000; verify a later January correction leaves copied February targets unchanged.
- [ ] 2.7 Implement parent Auto mode from present child targets with missing child entries ignored, and explicit parent override persisting through child edits and copies; verify restoring Auto derives the parent without changing children and verify an explicit override below the child sum still produces an over-allocation callout.

## 3. Currency facts, pending conversions, and rounding agreement

- [ ] 3.1 Retain plan selected currency and native target amounts; freeze base equivalents at save time with rate source, effective date, and policy version; verify display-currency changes do not rewrite plan targets or frozen facts.
- [ ] 3.2 Compare actuals in the plan's selected currency at transaction-date facts; verify A11-style USD 100 at RUB 90 remains RUB 9,000 in historical planning comparison after later rate/display changes.
- [ ] 3.3 Verify copying a plan refreshes base equivalents at copy save time while leaving original frozen equivalents and native values unchanged; prohibit reconverting rounded display amounts.
- [ ] 3.4 Verify pending actual rows are excluded from complete totals with visible incomplete status; a RUB 10,000 income subtotal with pending USD 100 expense does not become final delta or allocation basis; supplying manual RUB 90 resolves expense to RUB 9,000 and actual delta to RUB 1,000 once.
- [ ] 3.5 Verify aggregate rounding agreement: two USD 1 expenses at RUB 90.125 each display RUB 90.13 per row but planning totals compute RUB 180.25 combined expense and RUB 19.75 distributable surplus from RUB 200 income, agreeing with Statement, Budget Summary, and Dashboard and explaining the one-kopeck difference.
- [ ] 3.6 Verify invalid conversion input is rejected before save while valid saved pending actuals remain distinct and visible.

## 4. Automatic closure, corrections, and overrun signaling

- [ ] 4.1 Implement automatic month closure on the first day of the next month, including January closing on February 1 and December closing on January 1 across a year boundary; verify reopening later closes every elapsed prior month with no background job and leaves the current month open.
- [ ] 4.2 Implement Q01 closed-month warnings for intentional Statement add, edit, delete, duplicate, move, undo, and future import writes affecting closed months; verify date moves check both source and destination months, a batch shows one confirmation naming all affected closed months, cancellation changes nothing, and confirmation applies only requested changes and recalculates affected results once.
- [ ] 4.3 Verify A09: close January on February 1 with a copied February plan; confirm a warned January correction refreshes January totals/reporting while February copied targets and frozen equivalents remain independent and account observations remain unchanged.
- [ ] 4.4 Verify closure and recalculation never mutate Statement rows or account observations; verify intentional missed-expense addition, deletion, move out of a closed month, move into a closed month, cancelled batch, confirmed batch, duplicate, undo, and future import warning contract, without blocking real expenses.
- [ ] 4.5 Compute overrun status from a set plan target and complete actuals only; verify A08 spending 6,000 on a 5,000 plan saves normally and exposes overrun status only to Home, with no overrun alert banners in Planning or Statement and no automatic budget reassignment.
- [ ] 4.6 Verify pending actuals suppress definitive overrun status and no-limit categories never produce overrun status.
- [ ] 4.7 Verify subtle inline colors distinguish near/over-limit expense warning, neutral in-plan expense, and above-plan income success with text or icon cues and never render a Planning alert banner; verify non-color cues remain usable in all themes and zoom levels.

## 5. Plan-versus-actual views and archived references

- [ ] 5.1 Implement side-by-side plan versus actual views, monthly totals, charts, category/subcategory breakdown, and shares without double counting limits or rows.
- [ ] 5.2 Verify archived category IDs remain resolved and displayable in historical/copied plans while new target selection requires active categories; verify periods label full year-month and years.
- [ ] 5.3 Verify incomplete actuals, missing limits, intentional zeros, archived labels, and editing over-allocation remain visually and textually distinct, including accessible summaries beyond color.
- [ ] 5.4 Implement one vertically scrollable Planning destination with separate income/expense tables, expandable subcategories, unobtrusive inputs, totals below tables, no separate plan-minus-actual column, and hover/focus difference details.
- [ ] 5.5 Implement four independent plan/actual by income/expense pies with subcategory drill and Back restoring chart/focus; verify empty, one-category, unmatched override, and zero cases without fabricated slices, plus keyboard charts and text summaries.
- [ ] 5.6 Implement the half-width allocation editor consuming Budget Summary percentages/recommendations: group each percentage with its matching recommended amount, wrap long localized account labels without overlap or page-wide overflow, and keep values visible at zoom down to the 720x480 baseline.
- [ ] 5.7 Integrate the cooperating adjacent Support slot using Support-owned eligibility/content; verify an eligible banner never displaces totals, tables, pies, percentages, or recommendations and its absence leaves no placeholder or changed layout; implement no Support URLs, eligibility arithmetic, or network requests in Planning.

## 6. Cross-capability integration and review

- [ ] 6.1 Add synthetic integration tests with Categories, Statement, Currencies, Budget Summary, Dashboard, Personalization, and Support consumers; verify derived projections invalidate after plan/actual/category/rate/display/support-reminder changes and shared conversion resolution refreshes once.
- [ ] 6.2 Test profile-switch cancellation for pending plan saves and corrections so late writes cannot mutate the destination profile.
- [ ] 6.3 Verify Support/Home placement boundary: Planning exposes complete actual-delta/comparison data and a cooperating adjacent slot only; Support owns banner eligibility/content/height, Dashboard owns Home banners and the share square, no placeholder remains when absent, and neither capability mutates planning values. A19 remains owned by `add-support`.
- [ ] 6.4 Update traceability, roadmap, memory, and project documentation with actual implementation and test evidence when work begins; do not mark planned scenarios as executed.
- [ ] 6.5 Run strict OpenSpec validation for this change and rerun global validation after edits.
- [ ] 6.6 Stop for human review before implementation, staging, committing, pushing, or archiving.
