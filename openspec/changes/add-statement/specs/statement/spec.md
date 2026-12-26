# Spec Delta: statement

## Purpose

Define CheapApp's keyboard-first income and expense statement table, including row fields and validation, dense entry, safe row actions, search and period views, independent account references, refund semantics, dated conversion facts, and exclusion of automatic entries.

## ADDED Requirements

### Requirement: Statement row fields and validation

CheapApp SHALL store each statement row with a stable ID, type of income or expense only, complete calendar date, parent category ID, child subcategory ID, positive original amount, original currency, stored conversion facts, optional account ID, and comment with user tags. Required fields MUST validate before commit; invalid or blank rows MUST NOT be saved.

#### Scenario: Valid expense row is committed

- **WHEN** the user enters an expense with a complete date, compatible category and subcategory, positive amount, and valid currency
- **THEN** CheapApp saves one row with a new stable ID and includes its amount in expense totals

#### Scenario: Incomplete or invalid row is rejected without losing input

- **WHEN** the user presses Enter with a missing required field, mismatched category type, or zero or negative amount
- **THEN** CheapApp creates no row, shows row-level errors, and preserves the entered values and focus

### Requirement: Dense keyboard table workflow

The Statement SHALL use a full-width dense six-column grid with spare blank rows and SHALL preserve direct typing, paste, Tab, Shift+Tab, Enter, and Ctrl or Shift range selection. Navigating blank cells MUST NOT persist a row. Enter SHALL validate the current row; on success it commits the row and starts a new blank row, and blank placeholder cells or partial drafts MUST NEVER enter committed totals or create transactions.

#### Scenario: Tab through spare cells creates nothing

- **WHEN** the user tabs through blank spare cells at the bottom of the Statement
- **THEN** focus advances without saving rows and totals remain unchanged

#### Scenario: Enter commits a row and opens the next blank row

- **WHEN** the user finishes a valid row and presses Enter
- **THEN** CheapApp saves that row once, places focus in the first editable cell of a new blank row, and leaves spare cells unpersisted

#### Scenario: Direct entry, paste, and range selection stay in the grid

- **WHEN** the user types directly, pastes values into editable cells, moves with Shift+Tab, or selects a Ctrl or Shift key range and clears draft cells
- **THEN** edits stay within the grid, no row is committed before Enter or an explicit action, no committed total changes from a partial draft, and focus and selection remain predictable

### Requirement: Immediate type choice and two-character matches

On a blank Statement row, focusing the type cell SHALL immediately offer Income and Expense. Category, subcategory, and comment matches MUST begin only after two trimmed characters, respect composition and case, deduplicate results, and be visibly bounded. Matches follow selected type and parent and hide when input returns to one character, on Escape, or on blur. Tab MUST accept a visibly highlighted suggestion, advance, and MUST NOT autofill any other cell.

#### Scenario: Immediate type choices appear on blank type focus

- **WHEN** the user focuses the type cell of a blank Statement row
- **THEN** Income and Expense are offered immediately, choosing one fills only the type cell, and no other cell or row is auto-filled or saved

#### Scenario: One and two character transitions show and hide suggestions

- **WHEN** the user enters a one-character query, adds a second non-space character, trims surrounding spaces, then backspaces to one character or presses Escape or blurs the field
- **THEN** no suggestions appear at one character, matching suggestions appear from two trimmed characters for the selected type and parent, and they hide again on one character, Escape, or blur

#### Scenario: Tab completion accepts only the highlighted suggestion

- **WHEN** a matching suggestion is visibly highlighted for a category, subcategory, or comment field and the user presses Tab
- **THEN** only that cell receives the highlighted value and advances focus, no other cell is auto-filled, and without a highlighted match Tab advances without replacing the input

#### Scenario: Large category sets remain bounded

- **WHEN** the active profile contains a large category tree with many matching labels and the user types a two-character query
- **THEN** matching stays filtered by type, parent, and query in a bounded visible suggestion list without imposing a fixed category-count limit, widening the page, or offering archived items

#### Scenario: Localized matching respects composition and case

- **WHEN** Russian or English text is entered with mixed case, surrounding spaces, or an active input composition sequence
- **THEN** matching uses trimmed case-folded input without corrupting the composed or original display text and deduplicated suggestions keep a safe saved form

### Requirement: Profile-scoped safe comment history

Comment suggestions SHALL use only saved comments from the active profile and MUST exclude unsaved draft values and the current row's own comment. History MUST be deduplicated for matching while preserving a safe saved display form, start matching at two trimmed characters, stay local, and MUST NOT be sent to any service or autofill any field except the chosen comment.

#### Scenario: Comment history excludes drafts, current row, and other profiles

- **WHEN** the active profile has saved comments, another unsaved row contains a draft comment, the current row has a saved comment, and another profile has different saved comments
- **THEN** suggestions include the active profile's saved comments but exclude the draft value, the current row's own value, and every other profile's comments

#### Scenario: Comment history stays deduplicated and local

- **WHEN** saved comments repeat with different surrounding spaces or letter case and the user requests comment matches
- **THEN** matching comments are deduplicated to a safe display value, no service request is sent, and choosing one fills only the comment cell

### Requirement: Row edit, delete, duplicate, and undo

Users SHALL be able to add missed rows, edit, delete, duplicate, move dates, and undo reversible row actions. Duplicating a draft MUST copy its entered cells without committing it and return focus to the invoking cell. Undo MUST be session-bounded, MUST NOT imply infinite history, and MUST target the affected row by ID even when search, filters, sorting, or period views are active. Any row action MUST NOT alter account observations.

#### Scenario: Delete and undo under an active filter

- **WHEN** the user deletes a row while a filter hides some rows and then invokes undo
- **THEN** CheapApp restores the deleted row by its stable ID and shows it only if it matches the active filter

#### Scenario: Draft duplication returns focus to the original cell

- **WHEN** the user duplicates a partially entered draft row from a selected cell
- **THEN** the new draft copies only the entered cells, no row is committed, and focus returns to the same cell and row from which duplication was invoked

#### Scenario: Undo history is cleared when the profile session ends

- **WHEN** the user logs out, closes the app, or switches profiles
- **THEN** the previous session undo history is discarded and no later undo can mutate that profile

### Requirement: Closed-month warning for intentional row actions

Statement SHALL support intentional add, edit, delete, duplicate, date move, import (via future data-exchange), and undo, including in closed months. Before confirming a write affecting a closed month, it MUST show Planning's warning. Date moves MUST check source and destination months; a batch MUST use one confirmation naming all affected closed months. Cancel changes nothing; confirm applies only requested changes, refreshes results, and preserves account observations and copied plans.

#### Scenario: Missed expense in a closed month warns before saving

- **WHEN** January is closed and the user adds a missed 500 RUB expense dated in January and confirms the warning naming January
- **THEN** Statement saves exactly that one row after validation, affected results refresh, and account observations and copied plans remain unchanged

#### Scenario: Deleting a closed-month row warns before removal

- **WHEN** January is closed and the user deletes a January expense and confirms the warning naming January
- **THEN** Statement removes only that requested row, refreshes affected results, and leaves account observations and copied plans unchanged

#### Scenario: Moving a row out of a closed month checks the source month

- **WHEN** a row dated in closed January is moved to open February and the user confirms the warning naming January
- **THEN** Statement saves only the requested date change, refreshes January and February results, and leaves account observations and copied plans unchanged

#### Scenario: Moving a row into a closed month checks the destination month

- **WHEN** a row dated in open February is moved to closed January and the user confirms the warning naming January
- **THEN** Statement saves only the requested date change, refreshes January and February results, and leaves account observations and copied plans unchanged

#### Scenario: Cancelled batch warning writes no changes

- **WHEN** a batch of row changes affects closed January and February and the user cancels the single warning naming both months
- **THEN** no Statement row, account observation, copied plan, or derived result changes

#### Scenario: Confirmed batch warning applies only requested changes

- **WHEN** a batch affecting closed January and February is confirmed through the single warning naming both months
- **THEN** Statement saves only the requested changes, refreshes affected results, and leaves unrelated rows, account observations, and copied plans unchanged

### Requirement: Stored-fact row duplication

Duplicating SHALL create a new row with a new stable ID copying stored facts: type, date, category/subcategory IDs, positive original amount and currency, stored conversion facts (source, effective date, policy version), optional account ID, and comment. It MUST NOT parse formatted screen values or copy identity metadata; changed date, amount, or currency MUST preview recomputation before save, and a copied archived category stays an unsaved draft pending active reselection.

#### Scenario: Duplicate copies stored facts instead of displayed values

- **WHEN** a RUB-based profile has a USD 100 expense at a manual rate of RUB 90 per USD displaying RUB 9,000 and the user duplicates it without other edits
- **THEN** the copy receives a new stable ID with USD 100 original amount, original date, manual rate, source, policy version, and RUB 9,000 equivalent, while the original and account balance stay unchanged

#### Scenario: Comment-only duplicate edit preserves money and conversion facts

- **WHEN** the user duplicates a row and edits only its comment before saving
- **THEN** the copy keeps the original amount, currency, date, rate source, effective date, policy version, and base equivalent, and only its comment and update metadata change

#### Scenario: Changed duplicate date, amount, or currency recomputes after preview

- **WHEN** the user edits the duplicate's date, amount, or currency before committing
- **THEN** CheapApp requests a new currency preview, shows recomputed conversion facts, and saves only after the changed row validates

#### Scenario: Archived category duplicate awaits reselection

- **WHEN** the user duplicates a row whose category or subcategory is archived
- **THEN** the copy remains an unsaved draft until an active compatible category is selected, while the original row is unchanged

#### Scenario: Duplicate and delete never alter account observations

- **WHEN** the user duplicates, deletes, or undoes a row linked to an account
- **THEN** the account balance and holding quantities remain unchanged

### Requirement: Dependent category suggestions and archived history

Statement entry SHALL suggest only active subcategories matching the selected row type and parent category. Existing rows MUST remain bound to archived category IDs and display them after archival; editing unrelated fields MUST NOT force replacement, while choosing a new category MUST use an active compatible item.

#### Scenario: Suggestions follow selected type and parent

- **WHEN** the user selects an expense parent category on a new row
- **THEN** only active expense children of that parent appear as subcategory choices and archived items are absent

#### Scenario: Archived reference remains displayable on an existing row

- **WHEN** the user edits the comment of a row whose category was archived
- **THEN** the row remains valid with the archived ID and displays its resolved historical label

### Requirement: Search, filters, sorting, and date periods

Statement SHALL search comments and user tags, filter by type, category, subcategory, account, tag, and date range, sort by row columns, and provide single-month or arbitrary date-range views. Rules MUST use full calendar dates with years so identical month names in different years remain distinct; searching, filtering, or sorting MUST NOT mutate rows.

#### Scenario: Comment and tag search finds matching rows

- **WHEN** a comment contains the tag `#taxi` and the user searches or filters for that tag
- **THEN** the matching row is shown and editing its comment updates both comment search and derived tag membership

#### Scenario: Same month name in different years is distinct

- **WHEN** rows exist in March 2026 and March 2027 and the user selects March 2026
- **THEN** only rows dated in March 2026 appear and year is preserved in the period view and date filter

#### Scenario: Arbitrary date range and sorting leave stored data unchanged

- **WHEN** the user selects an arbitrary range and sorts by amount
- **THEN** display order changes while row values, dates, IDs, and persisted order keys remain unchanged

### Requirement: Account reference independence

An optional account reference SHALL resolve to an existing account ID and MUST NOT modify that account's balance observations or holding quantities. Recording, editing, deleting, undoing, or duplicating a linked row MUST leave account values unchanged.

#### Scenario: A01 linked expense leaves the manual balance unchanged

- **WHEN** the user records a linked expense of 500 against an account with a manual balance observation of 10,000
- **THEN** expense totals rise by 500 and the account balance remains 10,000

### Requirement: Refunds and mixed purchases

A refund SHALL be recorded as a separate income row on the refund date while the original expense remains unchanged. A mixed purchase SHALL be represented by two independent rows, and row amounts MUST remain positive with income or expense type defining direction.

#### Scenario: A04 refund is separate income on its date

- **WHEN** the user records a 5,000 expense in one month and a later refund
- **THEN** the original 5,000 expense remains unchanged and the refund appears as income on the refund date

#### Scenario: Mixed purchase uses two independent rows

- **WHEN** one purchase combines an expense and a cashback or refund component
- **THEN** CheapApp stores the expense and income as two separate rows with their own IDs and totals

### Requirement: Currency preview and stored conversion facts

A new row SHALL default currency to the active display currency and allow override. Before save, Currency preview MUST show original amount, converted result, base equivalent, rate source, effective date, nominal units, and manual-override status. Saved rows MUST retain original money and dated conversion facts; unresolved rates MUST be visibly pending or incomplete and MUST NEVER become zero or an invented rate.

#### Scenario: A11 historical expense keeps dated conversion facts

- **WHEN** a RUB-based profile records USD 100 at RUB 90 per USD and later a USD account revalues at RUB 95
- **THEN** the saved historical expense remains RUB 9,000 and excludes the account revaluation from income

#### Scenario: A12 offline manual rate is retained after display round-trip

- **WHEN** the user switches display currency away and back and records a transaction offline with a manual rate and effective date
- **THEN** existing original values stay unchanged and the new row retains the manual rate, effective date, and source

#### Scenario: Missing rate is pending rather than zero

- **WHEN** no official, cached, or manual rate is available for a row's currency conversion
- **THEN** the preview and saved row mark conversion pending or incomplete, exclude it from complete converted totals, and store no zero or fabricated rate

### Requirement: Pending conversion status and resolution

A valid saved row whose conversion lacks a usable rate SHALL be distinct from invalid supplied rate input, which MUST be rejected before save with an error and no saved row. Pending conversion status MUST stay visible to consumers. Resolving a pending row with an explicit valid rate MUST update its stored conversion facts once, recompute affected projections once, and create no duplicate row or account mutation; Statement MUST NOT present known partial subtotals as final surplus.

#### Scenario: Invalid rate input is rejected before save, while a valid row stays pending

- **WHEN** a user enters an invalid manual rate such as zero, negative, malformed, or undated input, and separately saves a valid expense with no usable rate
- **THEN** the invalid input is rejected with an error and creates or updates no row, while the valid expense persists with visible incomplete conversion status and no fabricated rate

### Requirement: Aggregate statement totals and reconciliation

Statement SHALL compute income and expense totals from exact unrounded original amounts and stored dated conversion facts using the Currencies aggregate rounding boundary, rounding once at the final target boundary and never summing displayed rounded rows. Statement MUST agree with Planning, Budget Summary, and Dashboard on aggregate values and visibly explain any one-minor-unit difference from displayed row sums.

#### Scenario: Aggregate expense rounds once instead of summing rounded rows

- **WHEN** a RUB-based statement contains two USD 1 expenses at RUB 90.125 per USD, each displayed as RUB 90.13
- **THEN** Statement reports the RUB expense total as RUB 180.25, not RUB 180.26, and explains the one-kopeck difference from the displayed row sum

#### Scenario: Pending conversion yields a known subtotal without final surplus

- **WHEN** a RUB-based month has RUB 10,000 income and a valid USD 100 expense saved with no usable rate before Planning, Budget Summary, or Dashboard loads
- **THEN** those views show RUB 10,000 as a known income subtotal with the expense and actual delta marked incomplete, do not present RUB 10,000 as final surplus or allocate recommendations from it, and recompute once when a manual RUB 90 per USD rate is supplied without changes to account balances

### Requirement: No automatic statement entries

The Statement MUST NOT create scheduled recurring entries, automated drafts, or background transactions. Reopening a profile, passage of time, or provider refresh MUST NOT add rows; every transaction MUST result from explicit user commit or an explicitly confirmed import or AI proposal.

#### Scenario: Q09 reopen and time passage create no drafts

- **WHEN** a user records a salary or rent row, closes and reopens the app, and advances the calendar to another month
- **THEN** no recurring or draft transaction is created until the user explicitly enters or confirms one

### Requirement: Six visible columns and row detail fields

The Statement grid SHALL show exactly six visible columns: Type, Date, Category, Subcategory, Amount, and Comment. Currency selection MUST live inside the Amount cell, and optional account association MUST appear in row details rather than as a seventh visible column.

#### Scenario: Six visible columns define the statement grid

- **WHEN** the Statement destination renders a populated or blank profile
- **THEN** the visible grid headers are Type, Date, Category, Subcategory, Amount, and Comment, with no separate currency or account column

#### Scenario: Currency and optional account remain usable in their approved places

- **WHEN** the user changes a row's currency or links an account to a row
- **THEN** currency selection occurs inside the Amount cell, optional account association is available in row details, and the six visible columns remain unchanged
