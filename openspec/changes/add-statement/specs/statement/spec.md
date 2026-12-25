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

The Statement SHALL use a dense desktop table with spare blank grid cells at the bottom. Tab SHALL advance to the next empty editable cell without persisting a row. Enter SHALL validate the current row; on success it commits the row and starts a new blank row, and blank placeholder cells MUST NEVER create transactions.

#### Scenario: Tab through spare cells creates nothing

- **WHEN** the user tabs through blank spare cells at the bottom of the Statement
- **THEN** focus advances without saving rows and totals remain unchanged

#### Scenario: Enter commits a row and opens the next blank row

- **WHEN** the user finishes a valid row and presses Enter
- **THEN** CheapApp saves that row once, places focus in the first editable cell of a new blank row, and leaves spare cells unpersisted

### Requirement: Row edit, delete, duplicate, and undo

Users SHALL be able to edit, delete, duplicate, and undo reversible row actions. Duplicating MUST create a new row with a new stable ID. Undo MUST be session-bounded, MUST NOT imply infinite history, and MUST target the affected row by ID even when search, filters, sorting, or period views are active.

#### Scenario: Duplicate row receives a new ID

- **WHEN** the user duplicates an existing statement row
- **THEN** a new independent row exists with its own stable ID, copied visible values, and no overwrite of the original

#### Scenario: Delete and undo under an active filter

- **WHEN** the user deletes a row while a filter hides some rows and then invokes undo
- **THEN** CheapApp restores the deleted row by its stable ID and shows it only if it matches the active filter

#### Scenario: Undo history is cleared when the profile session ends

- **WHEN** the user logs out, closes the app, or switches profiles
- **THEN** the previous session undo history is discarded and no later undo can mutate that profile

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

### Requirement: No automatic statement entries

The Statement MUST NOT create scheduled recurring entries, automated drafts, or background transactions. Reopening a profile, passage of time, or provider refresh MUST NOT add rows; every transaction MUST result from explicit user commit or an explicitly confirmed import or AI proposal.

#### Scenario: Q09 reopen and time passage create no drafts

- **WHEN** a user records a salary or rent row, closes and reopens the app, and advances the calendar to another month
- **THEN** no recurring or draft transaction is created until the user explicitly enters or confirms one
