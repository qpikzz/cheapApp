# Spec Delta: planning

## Purpose

Define CheapApp's year-month plans: blank and copied snapshots, category and subcategory limits without double counting, Auto and explicit parent targets, missing-versus-zero targets, no unused-limit carryover, dated currency comparison, automatic month closure, warned closed-month corrections, R5.1 tables and drillable charts, and Home-only overrun alerts.

## ADDED Requirements

### Requirement: Year-month plan identity and navigation

Plans SHALL be identified by profile and a complete `YYYY-MM` year-month key. Navigation SHALL move across months and years, including future months, and queries MUST match the full year-month rather than month names. Plans for the same month name in different years MUST remain distinct records.

#### Scenario: Same month name in different years is distinct

- **WHEN** plans exist for March 2026 and March 2027 and the user opens March 2026
- **THEN** only March 2026 targets and actual comparisons appear, and the March 2027 plan remains unchanged

#### Scenario: Future month navigation opens an independent blank plan

- **WHEN** the user navigates forward to a future year-month with no existing plan
- **THEN** Planning offers an explicit blank plan for that full year-month key without borrowing another year's targets

### Requirement: Blank plan and independent plan snapshots

Creating a blank plan SHALL create an independent record with missing target amounts, no copied Statement actuals, and `blank` source metadata. Any plan copy MUST be a new independent snapshot with its own stable ID, source metadata, and saved base equivalents; later edits to source or copy MUST NOT change the other.

#### Scenario: Blank plan starts with missing limits rather than zeros

- **WHEN** the user creates a blank plan for a month
- **THEN** category targets are missing (no limit set), intentional zero is not implied, and actual spending still compares without falsely showing a zero limit

#### Scenario: Editing a copied plan does not change its source

- **WHEN** the user creates a copy of the previous plan and edits the copy's targets, selected currency, or source-derived data
- **THEN** the source plan's targets, frozen base equivalents, and metadata remain unchanged and the copy retains its new identity

#### Scenario: A07 copied February target stays fixed after a January correction

- **WHEN** February Food target was copied from January's 10,000 RUB plan or 8,000 RUB actual spending and January actual spending is later corrected
- **THEN** the copied February target remains 10,000 RUB from the plan copy or 8,000 RUB from the actuals copy, and the later January correction does not silently refresh either copied target

### Requirement: Copy previous plan and allocation inheritance

Copy previous plan SHALL copy the prior month's native target amounts and optional child breakdown into a new snapshot while refreshing base equivalents at copy save time, leaving the source frozen equivalents unchanged. Monthly allocation shares SHALL inherit from the previous month independently of copied amounts.

#### Scenario: Copy previous plan refreshes base equivalents independently

- **WHEN** a previous plan has native targets with a frozen base equivalent and rate facts change before the user copies it
- **THEN** the copy retains native target values and receives refreshed save-time base equivalent facts, while the original frozen base equivalent remains unchanged

#### Scenario: Allocation shares inherit independently of amounts

- **WHEN** the user copies a previous plan or creates a blank plan for the next month after editing prior-month allocation shares
- **THEN** the new month inherits editable allocation shares from the previous month without copying target amounts between months, and editing the new month does not change the prior month's shares

### Requirement: Copy previous actuals

Copy previous actuals SHALL build an independent plan snapshot from prior-month complete Statement income and expense totals by category and subcategory, converted into the plan's selected currency using transaction-date conversion facts. It MUST NOT mutate Statement rows, and pending prior actuals MUST NOT become zero.

#### Scenario: Copy previous actuals derives targets without mutating Statement

- **WHEN** the prior month has complete Statement actuals and the user invokes copy previous actuals
- **THEN** the new plan receives independent category targets derived from those actuals at transaction-date rates with `copied_actuals` source metadata, and Statement rows remain unchanged

#### Scenario: A07 copy previous actuals uses actual spending without adding unused amount

- **WHEN** January Food has a 10,000 RUB plan target and complete actual spending of 8,000 RUB, and the user creates February by copying previous actuals
- **THEN** February Food target is 8,000 RUB with `copied_actuals` source metadata, Statement rows remain unchanged, and the unused 2,000 RUB is not added

#### Scenario: Pending prior actual is not copied as zero

- **WHEN** the prior month has a valid USD 100 expense with pending conversion
- **THEN** the affected copied target is marked incomplete rather than zero or fabricated, and Statement is not modified

### Requirement: Category and optional subcategory targets without double counting

Plans SHALL store targets by category ID and optional child subcategory IDs. An overall category limit MUST remain authoritative without filling every child. Child targets consume the parent limit and MUST NOT add to totals; plan totals MUST count each parent target once, and actual roll-up MUST count each Statement row once.

#### Scenario: A07 parent limit and child breakdown do not double count

- **WHEN** a Food parent limit is 10,000 with child targets 4,000, 3,000, and 1,000 and actual spending is 8,000
- **THEN** the parent limit remains 10,000, unallocated is 2,000, planned Food total is 10,000 rather than 18,000, and actual Food spending is 8,000 counted once

#### Scenario: Parent limit can exist without child targets

- **WHEN** the user sets a parent limit and leaves all child targets missing
- **THEN** the parent target and actual comparison work normally without requiring child amounts to be filled

#### Scenario: Actual row counts once in parent and child breakdown

- **WHEN** an expense row has a parent category ID and a child subcategory ID
- **THEN** the parent actual includes the row once and the child detail includes it once, and displayed parent and child totals are never summed together

### Requirement: Parent target auto-follow and explicit override

A parent plan target SHALL be in Auto mode by default, derived as the sum of present child targets, with no child targets treated as missing rather than zero. Setting an explicit parent target MUST switch only that parent to override mode and persist it across child edits and copies until the user restores Auto; restoring Auto MUST immediately derive the parent from present children without changing child targets.

#### Scenario: Auto parent follows child sums while children change

- **WHEN** a blank expense parent has no child targets and the user enters child targets 4,000 and 3,000, then changes one child target to 4,500
- **THEN** the parent is missing before any child target exists, becomes 7,000 in Auto mode, then becomes 7,500 while the unchanged child remains 3,000

#### Scenario: Explicit parent override persists until Auto is restored

- **WHEN** the user sets a parent target explicitly to 10,000 with child targets 4,000, 3,000, and 1,000, changes one child to 4,500, copies the plan, and later restores Auto
- **THEN** the parent stays 10,000 through the child edit and copy, and restoring Auto derives the parent as 8,500 without changing any child target

### Requirement: Missing versus intentional zero and over-allocation callout

A missing target MUST differ from an intentional zero target. Missing means no limit is set and MUST NOT trigger overrun; intentional zero is a limit that overruns on any positive actual expense. Child targets exceeding their parent limit MUST be called out while editing without changing the parent limit.

#### Scenario: Missing limit differs from intentional zero

- **WHEN** one category has no target and another has an intentional zero target, and both have positive actual spending
- **THEN** the missing category shows no limit and no overrun, while the zero-limit category shows a zero limit and Home overrun status for the spending

#### Scenario: Child over-allocation is called out while editing

- **WHEN** child targets under a 10,000 parent limit total 12,000
- **THEN** Planning calls out an editing over-allocation of 2,000 while leaving the parent limit at 10,000 and not adding child amounts to overall totals

### Requirement: No unused-limit carryover

Unused plan limits MUST NOT roll into another month through automatic transition, copy previous plan, copy previous actuals, or reopening. Next month targets MUST come only from their explicit source: blank leaves targets missing, copy previous plan retains prior targets, and copy previous actuals uses actual spending. Savings MUST appear through actual delta rather than increased future limits.

#### Scenario: A07 unspent amount does not carry over

- **WHEN** January Food limit is 10,000 RUB, complete actual spending is 8,000 RUB, and February is created blank
- **THEN** February Food target is missing, distinct from an explicit zero, and the unused 2,000 RUB is absent from February

#### Scenario: A07 copy previous plan carries the target without the unused amount

- **WHEN** January Food limit is 10,000 RUB, complete actual spending is 8,000 RUB, and February is created by copying the January plan
- **THEN** February Food target is 10,000 RUB and the unused 2,000 RUB is not added

### Requirement: Plan currency, frozen equivalents, and actual comparison

Each plan SHALL retain its selected currency and native target amounts, freezing a base equivalent at save time with conversion facts including policy version. Actuals MUST compare in the plan's selected currency using transaction-date facts, copies MUST refresh base equivalents at copy save time, and display-currency changes MUST NOT rewrite plans or reconvert rounded display amounts.

#### Scenario: Actual comparison uses transaction-date conversion facts

- **WHEN** a RUB plan compares a USD 100 actual recorded at a manual RUB 90 per USD and the display currency later changes
- **THEN** the compared actual remains RUB 9,000 from the transaction-date facts and the stored plan facts are unchanged

#### Scenario: Display currency switch leaves plan facts unchanged

- **WHEN** the user changes the profile display currency
- **THEN** plan selected currency, native targets, frozen base equivalents, and actual comparison facts remain unchanged while views use the selected display

### Requirement: Pending conversions and aggregate rounding agreement

Pending actual conversions MUST be excluded from complete actual totals; known partial totals MUST show incomplete status and MUST NOT produce a final delta, definitive overrun, or allocation basis. Resolving a pending row MUST refresh Planning once. Planning totals MUST round once from exact facts and agree with Statement, Budget Summary, and Dashboard.

#### Scenario: Pending conversion keeps plan actual incomplete

- **WHEN** a RUB-based month has RUB 10,000 income and a valid USD 100 expense pending conversion, then the user supplies manual RUB 90 per USD
- **THEN** before resolution Planning shows known RUB 10,000 income with incomplete expense and actual delta without a final delta or allocation basis; after resolution expense is RUB 9,000, actual delta is RUB 1,000, and affected Planning projections refresh once

#### Scenario: Aggregate planning values explain one-kopeck row difference

- **WHEN** a RUB month has RUB 200 income and two USD 1 expenses at RUB 90.125 per USD, each displayed as RUB 90.13
- **THEN** Planning reports RUB 180.25 combined expense and RUB 19.75 distributable actual delta, agrees with Statement, Budget Summary, and Dashboard, and visibly explains the one-kopeck difference from the displayed row sum

### Requirement: Automatic month closure across years and reopening

An open month SHALL close automatically on the first day of the next month, including January 1 after December and when the app reopens later. Closure MUST NOT require a background scheduler, MUST record closed status, and MUST leave the new current month open.

#### Scenario: January closes on February 1

- **WHEN** January is open and the calendar reaches February 1
- **THEN** January is closed, February is open, and no plan targets or Statement rows are created or changed by closure

#### Scenario: December closes across a year boundary after reopening

- **WHEN** December 2026 is open and the app is reopened on February 1, 2027
- **THEN** December and January are closed, February is open, and closure occurred without a running background job

### Requirement: Warned closed-month corrections and plan independence

Closure and recalculation MUST NOT mutate Statement rows or account observations. Users MAY intentionally add, edit, delete, duplicate, move, import, or undo rows in closed months. Before a closed-month write, warn via Planning status; date moves MUST check source and destination months, and a batch MUST show one confirmation naming affected closed months. Cancel changes nothing; confirm applies only requested changes, recalculates results, and preserves account observations and copied plans.

#### Scenario: A09 January correction refreshes totals without changing February copy

- **WHEN** January closes on February 1 with a copied February plan and the user edits a January actual after the warning and confirms
- **THEN** January totals and plan comparison refresh once, account observations and other rows remain unchanged, and February copied targets and frozen base equivalents remain independent and unchanged

#### Scenario: Cancelling closed-month warning leaves actual unchanged

- **WHEN** the user attempts to edit an actual in a closed month and cancels the warning
- **THEN** the Statement row, account observations, Planning comparisons, and copied plans remain unchanged

#### Scenario: Missed expense can be added to a closed month after confirmation

- **WHEN** January is closed and the user adds a missed 500 RUB expense dated in January and confirms the warning naming January
- **THEN** exactly that one row is created after normal validation, affected results recalculate, and account observations and copied plans remain unchanged

#### Scenario: Deleting a closed-month row requires confirmation and removes only that row

- **WHEN** January is closed and the user deletes a January expense and confirms the warning naming January
- **THEN** only the requested row is deleted, affected results recalculate, and account observations and copied plans remain unchanged

#### Scenario: Moving a row out of a closed month checks the source month

- **WHEN** a row dated in closed January is moved to open February and the user confirms the warning naming January
- **THEN** only the requested date change is saved, January and February results recalculate, and account observations and copied plans remain unchanged

#### Scenario: Moving a row into a closed month checks the destination month

- **WHEN** a row dated in open February is moved to closed January and the user confirms the warning naming January
- **THEN** only the requested date change is saved, January and February results recalculate, and account observations and copied plans remain unchanged

#### Scenario: Cancelled batch warning leaves all rows and results unchanged

- **WHEN** a batch of row changes affects closed January and February and the user cancels the single warning naming both months
- **THEN** no Statement row, account observation, copied plan, or derived result changes

#### Scenario: Confirmed batch warning applies only requested changes

- **WHEN** a batch affecting closed January and February is confirmed through the single warning naming both months
- **THEN** only the requested changes are saved, affected January and February results recalculate, and unrelated rows, account observations, and copied plans remain unchanged

#### Scenario: Closure creates no transactions

- **WHEN** a month closes automatically or after reopening and summaries recalculate
- **THEN** Statement rows, account observations, account balances, and copied plans are unchanged and no automatic entries appear

### Requirement: Single-scroll tables and four drillable pies

Planning SHALL be one vertically scrollable destination with separate income and expense tables, expandable subcategories, unobtrusive inputs, and totals below the tables. It MUST omit a separate plan-minus-actual column, show category differences on hover or focus, and render four independent plan/actual by income/expense pies that drill into subcategories and return with Back; empty, one-category, unmatched, and zero data MUST NOT fabricate slices.

#### Scenario: Tables omit a difference column and reveal it on hover or focus

- **WHEN** the user expands subcategories in the income and expense tables and points to or focuses a category difference
- **THEN** no separate plan-minus-actual column is rendered, the difference appears on hover or focus with its label, and totals remain below the tables

#### Scenario: Four category pies drill independently and return with Back

- **WHEN** the user drills from each of the income plan, income actual, expense plan, and expense actual pies into subcategories and activates Back
- **THEN** each pie opens its own subcategory detail with Back restoring that chart and its focus, and the four charts never substitute for one another

#### Scenario: Empty, one-category, unmatched, and zero charts stay honest

- **WHEN** category data has no values, one category, a parent override above its children, or confirmed zero totals
- **THEN** an empty or zero chart shows an explicit empty state without invented slices, one category produces a valid single-slice chart, and unmatched parent or child amounts stay labeled without fabricated category slices

### Requirement: Allocation editor layout and adjacent support slot

Planning SHALL place the allocation editor in a half-width lower panel with a cooperating adjacent slot for an eligible Support banner. Each account row MUST group its percentage input with its corresponding recommended amount, long account labels MUST wrap without overlapping controls or causing page-wide overflow, and an ineligible or hidden support state MUST leave the normal summary and allocation panel usable without a placeholder. Support owns eligibility and banner content.

#### Scenario: Percentage and amount grouping with long labels

- **WHEN** the allocation editor opens with a long localized account label and an account has a percentage and recommended amount
- **THEN** the editor occupies half-width, each percentage input is grouped with its matching recommended amount, the label wraps within its space, and no control overlaps or widens the page

#### Scenario: Support banner coexists without displacing planning values

- **WHEN** Support supplies an eligible banner for the adjacent Planning slot
- **THEN** the banner occupies that slot beside the allocation editor while totals, tables, pies, percentages, and recommendations remain visible and unchanged; when ineligible or disabled, no placeholder remains

### Requirement: Plan-versus-actual views, shares, and archived references

Planning SHALL display plan and actual values together with monthly totals, charts, category and subcategory breakdown, and shares. Missing targets, intentional zeros, incomplete actuals, and archived labels MUST remain distinct; archived category IDs MUST remain resolvable for historical and copied plans while new targets use active categories.

#### Scenario: Archived category remains displayable in historical plan

- **WHEN** a category used by a saved plan is archived and the user views that historical plan or a copy
- **THEN** the archived ID remains resolved and displayed with its historical label, while editing new targets requires selecting active categories

#### Scenario: Plan and actual breakdown counts each amount once

- **WHEN** a plan has parent and child targets and actual rows assigned to parent/child categories
- **THEN** monthly totals, category breakdown, charts, and shares count each parent target and each actual row once without double counting child breakdowns

### Requirement: Overrun alerts belong only on Home and never block expenses

Planning SHALL compute overrun status for Home from set plan targets and complete actual spending. Alert banners MUST appear only on Home; Planning MAY show subtle inline expense warning or over-limit colors, income above-plan success, and neutral accent otherwise, always with a non-color cue. Overrun MUST NOT block expense entry or save or automatically reassign budgets.

#### Scenario: A08 overrun warning appears only on Home and expense remains valid

- **WHEN** a category has a 5,000 plan limit and the user records a 6,000 expense
- **THEN** the expense is saved and valid, Statement and Planning show no overrun alert banner, any Planning inline color is not a banner, no budget amount is reassigned, and Home receives the overrun status

#### Scenario: Inline planning feedback distinguishes status without an alert banner

- **WHEN** an expense category is near or above its plan limit, another expense category is within plan, and an income category exceeds its plan
- **THEN** Planning applies its subdued expense warning or over-limit, neutral accent, and above-plan income status with text or icon cues and no overrun alert banner

#### Scenario: Pending actuals prevent a definitive overrun claim

- **WHEN** spending against a category includes a valid pending-conversion actual
- **THEN** Planning reports incomplete actual status and does not expose a definitive overrun for Home until the conversion resolves

### Requirement: Local month closure and rollback protection

Month closure SHALL follow local calendar-month boundaries from the current OS timezone, preserving `YYYY-MM` keys and stored dates. A backwards system-clock movement MUST NOT silently reopen a closed month or create a new automatic plan snapshot; closed-month intentional edits MUST remain gated by warnings and confirmation.

#### Scenario: Month boundary uses local OS timezone

- **WHEN** the local OS timezone reaches the first day of a new month
- **THEN** Planning closes the prior local month without shifting stored dates or mutating Statement rows or account observations

#### Scenario: Clock rollback does not reopen a closed month

- **WHEN** the system clock moves backward after a month has closed
- **THEN** Planning keeps the closed status, reports the clock anomaly, creates no automatic snapshot, and still requires warning and confirmation for intentional edits
