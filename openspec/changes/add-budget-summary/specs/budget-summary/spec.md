# Spec Delta: budget-summary

## Purpose

Define CheapApp's Budget Summary: actual and planned deltas, editable monthly allocation shares, advisory top-up recommendations with deterministic minor-unit conservation, individually selected reserve accounts, primary coverage, accepted selected-period-anchor secondary coverage, zero or incomplete denominators, and shared pending-conversion and aggregate-rounding contracts.

## ADDED Requirements

### Requirement: Actual delta, planned delta, and advisory boundary

Budget Summary SHALL derive actual delta as complete actual income minus complete actual expenses in a labeled reporting currency and SHALL display planned delta from Planning as comparison only. Planned delta MUST NOT add to spendable funds or recommendations. Summary MUST suggest amounts only and MUST NOT transfer money, create postings, change accounts, mutate Statement, or edit plan targets.

#### Scenario: Actual and planned deltas are labeled separately

- **WHEN** a month has actual income 50,000 and actual expenses 38,000 while the plan has different planned income and expenses
- **THEN** Summary displays actual delta 12,000 and planned delta separately for comparison only, and only actual delta 12,000 feeds recommendations

#### Scenario: A05 recommendations leave accounts and Statement untouched

- **WHEN** complete actual delta and valid shares produce recommendations of 4,200, 3,000, 2,400, 0, 1,200, and 1,200
- **THEN** those amounts appear only as suggested top-ups and no transfer, posting, account observation, holding, Statement row, or plan target changes

### Requirement: Editable monthly allocation shares and inheritance

Budget Summary SHALL store editable monthly percentages by `YYYY-MM` and destination account stable ID, each between 0 and 100. Shares MUST inherit from the previous month independently of copied plan amounts, editing one month MUST NOT change another, and complete allocation MUST total exactly 100%. A newly created account MUST enter current and later-month allocations at 0% without changing existing account shares.

#### Scenario: Inherited shares are independent per month

- **WHEN** the user edits prior-month shares for destination accounts and then opens the next month's summary
- **THEN** the next month inherits those shares independently of whether its plan was blank or copied, and editing the next month leaves the prior month's shares unchanged

#### Scenario: A06 incomplete 99 percent draft cannot finalize

- **WHEN** monthly allocation shares total 99% with otherwise positive actual delta
- **THEN** the draft remains editable and incomplete, final recommendations are disabled, and no final top-up amounts are presented

#### Scenario: Zero-share account is valid in a complete allocation

- **WHEN** shares are 35/25/20/0/10/10 across six destination accounts totaling 100%
- **THEN** the allocation is complete, the zero-share account remains listed with a zero recommendation, and the other accounts receive their proportional suggestions

#### Scenario: New account enters allocation at zero without redistribution

- **WHEN** a complete 100% allocation exists for 35/25/20/0/10/10 accounts and the user creates a new eligible destination account
- **THEN** the new account enters current and later-month allocations at 0%, existing percentages and recommendations remain unchanged, and the complete allocation still totals 100%

### Requirement: Recommendations and deficit zero top-ups

For each destination account, Budget Summary SHALL recommend `max(0, actual delta) * share / 100` when shares total 100%. When actual delta is zero or negative, all top-ups MUST display zero; unspent funds already appear in actual delta. Recommendations MUST label month, currency, source actual delta, share, and completeness.

#### Scenario: A05 positive actual delta recommends proportional top-ups

- **WHEN** actual income is 50,000, actual expenses are 38,000, and shares are 35/25/20/0/10/10
- **THEN** recommendations are 4,200 / 3,000 / 2,400 / 0 / 1,200 / 1,200 in the labeled currency

#### Scenario: A06 deficit produces zero top-ups despite a positive plan

- **WHEN** actual expenses exceed actual income even though planned income exceeds planned expenses
- **THEN** all account recommendations are zero, planned delta does not offset the deficit, and no transfer or account change occurs

#### Scenario: Zero actual delta produces zero top-ups

- **WHEN** complete actual income equals complete actual expenses with a valid 100% allocation
- **THEN** every account recommendation is zero and no negative or positive top-up is created

### Requirement: Deterministic minor-unit conservation

Final recommendations SHALL start from the once-rounded distributable actual delta, floor each positive unrounded share to target minor units, and assign leftover minor units by largest fractional remainder with stable account ID tie-breaking. When shares total exactly 100% and actual delta is positive, final recommendations MUST sum exactly to the distributable actual delta.

#### Scenario: Largest fractional remainder receives the leftover minor unit

- **WHEN** distributable actual delta is RUB 100.01 and shares are 33.33/33.33/33.34 across three accounts
- **THEN** floors are 33.33/33.33/33.34 with 0.01 remaining, the largest fractional remainder receives it, and final recommendations are 33.33/33.33/33.35 summing to RUB 100.01

#### Scenario: Equal fractional remainders break by stable account ID

- **WHEN** distributable actual delta is RUB 0.01 and two accounts have 50% shares each
- **THEN** both unrounded shares floor to 0.00, the single leftover kopeck goes to the lower stable account ID, and the recommendations are 0.01 and 0.00 summing to RUB 0.01

### Requirement: Individually selected reserve accounts

Budget Summary SHALL let users individually select reserve accounts by stable account ID independently of total capital. Selection MUST NOT change any account value, total capital, Statement, share, or recommendation; reserve capital MUST include only selected accounts with complete values, and no selected accounts MUST show a not-selected state rather than invented zero capital.

#### Scenario: Reserve selection does not change total capital

- **WHEN** the user selects or deselects an account as a reserve account
- **THEN** total capital and account values remain unchanged while reserve capital and coverage reflect only the current selection

#### Scenario: Unselected accounts stay out of reserve capital

- **WHEN** two accounts exist and only one is selected for reserves
- **THEN** reserve coverage uses only the selected account's complete value while total capital still includes both accounts

### Requirement: Primary coverage and zero or incomplete denominators

Primary coverage SHALL equal selected reserve capital at the relevant labeled valuation date divided by the selected month's complete actual expenses. A confirmed zero denominator MUST display "No expenses"; missing or incomplete selected-month expenses or reserve capital MUST mark coverage incomplete rather than zero or "No expenses". Pending income alone MUST NOT make complete coverage incomplete, and known reserve capital MUST remain visible when selected-month expenses are incomplete.

#### Scenario: A10 primary coverage reflects the selected closed month

- **WHEN** selected reserve capital is 120,000 RUB and closed monthly expenses are 30,000, 40,000, and 50,000 RUB with the last month selected
- **THEN** primary coverage is 2.4 months from 120,000 divided by 50,000

#### Scenario: Pending income leaves complete primary coverage available

- **WHEN** selected reserve capital is 120,000 RUB, selected-month expenses are complete at 50,000 RUB, and only selected-month income has a pending conversion
- **THEN** primary coverage remains 2.4 months while actual delta is incomplete and recommendations are unavailable

#### Scenario: Confirmed zero selected-month expenses shows No expenses

- **WHEN** the selected month's complete actual expenses are confirmed zero
- **THEN** primary coverage displays "No expenses" without division by zero, infinity, or an invented month count

#### Scenario: Incomplete selected-month expenses are not No expenses

- **WHEN** selected reserve capital is 120,000 RUB and selected-month expenses include a pending conversion instead of a complete 50,000 RUB total
- **THEN** primary coverage is incomplete, known reserve capital remains visible at 120,000 RUB, and the display does not show zero or "No expenses"

### Requirement: Three-closed-month secondary coverage and history limits

Secondary coverage SHALL divide selected reserve capital by average actual expenses for the three calendar months ending at the accepted selected-period anchor (DEC-014/IR-002): the selected month if closed, otherwise the most recent closed month before it. Fewer tracked months show their count and available average; zero tracked months hide the average; untracked months are not zero-spend; confirmed zero average displays "No expenses"; pending window expenses make it incomplete.

#### Scenario: A10 secondary coverage uses three closed months

- **WHEN** selected reserve capital is 120,000 RUB, January through March closed expenses are 30,000, 40,000, and 50,000 RUB, March is selected after April has closed, and April expenses are 60,000 RUB
- **THEN** the accepted anchor is March, the January through March average is 40,000 RUB, secondary coverage is 3 months, and April expenses do not change the result

#### Scenario: Open selected month anchors historical average to preceding closed month

- **WHEN** selected reserve capital is 120,000 RUB, December through February closed expenses are 50,000, 30,000, and 40,000 RUB, and open March is selected
- **THEN** the accepted anchor is February, the December through February average is 40,000 RUB, secondary coverage is 3 months, and open March expenses are excluded

#### Scenario: Pending historical expense makes only secondary coverage incomplete

- **WHEN** selected reserve capital is 120,000 RUB, selected-month complete expenses are 50,000 RUB, and a closed month in the historical window includes a pending-conversion expense
- **THEN** primary coverage remains 2.4 months while secondary coverage is marked incomplete

#### Scenario: Less history shows available closed-month count

- **WHEN** only one tracked closed month with expenses 30,000 exists and earlier months are untracked
- **THEN** secondary coverage shows a count of 1 available closed month, labels the average from available months rather than dividing 30,000 by three, and does not treat untracked months as zero-spend months

#### Scenario: No closed months hides the average

- **WHEN** no tracked closed month is available
- **THEN** secondary coverage displays count 0 and hides the average without claiming "No expenses" from missing history

#### Scenario: Confirmed zero average across closed months shows No expenses

- **WHEN** three tracked closed months are all confirmed zero actual expenses
- **THEN** secondary coverage displays "No expenses" without division by zero or infinity

### Requirement: Missing reserve capital is independent of actual delta

Missing, unknown, stale, or unsupported reserve account values MUST make reserve coverage incomplete while complete actual delta and recommendations based on complete shares remain usable. Pending income MUST NOT make coverage incomplete; pending selected-month expenses MUST mark primary coverage incomplete with known reserves visible; pending historical expenses MUST mark only secondary coverage incomplete. Missing expense history MUST differ from confirmed zero expenses.

#### Scenario: Missing reserve capital leaves actual delta usable

- **WHEN** selected reserve capital is unavailable while complete actual income is 80,000 RUB, complete selected-month expenses are 50,000 RUB, and allocation shares are complete
- **THEN** reserve coverage is unavailable or incomplete, actual delta 30,000 RUB and its recommendations remain usable, and no zero reserve capital is implied

#### Scenario: Missing expense history is not No expenses

- **WHEN** the selected month's expense history is untracked or incomplete
- **THEN** coverage is marked unavailable or incomplete, not "No expenses", while a confirmed zero expense total would display "No expenses"

### Requirement: Pending conversions and aggregate rounding agreement

Pending conversions MUST be excluded from complete actual totals and final recommendations; known partial totals MUST show incomplete status and MUST NOT produce final surplus or top-ups. Resolving a pending row MUST refresh Summary once. Summary MUST agree with Statement, Planning, and Dashboard on once-rounded aggregates and explain any one-minor-unit row-display difference.

#### Scenario: Pending conversion prevents final recommendations

- **WHEN** a RUB-based month has RUB 10,000 complete income and a valid USD 100 expense pending conversion, then the user supplies manual RUB 90 per USD
- **THEN** before resolution Summary shows known income with incomplete expense and actual delta and no final recommendations; after resolution expense is RUB 9,000, actual delta is RUB 1,000, recommendations recompute once, and no account balance changes

#### Scenario: Aggregate distributable surplus agrees across consumers

- **WHEN** a RUB month has RUB 200 income and two USD 1 expenses at RUB 90.125 per USD, each displayed as RUB 90.13
- **THEN** Statement, Planning, Summary, and Dashboard agree on RUB 180.25 combined expense and RUB 19.75 actual delta/distributable, recommendations allocate from 19.75, and the one-kopeck row-display difference is visibly explained
