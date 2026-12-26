# Spec Delta: categories

## Purpose

Define editable two-level income and expense category trees for CheapApp, including the minimal starter set, stable identity across renames, archive-based retention of referenced items, dependent-choice availability, and active option queries for Statement, Planning, large trees, and entry-time suggestions.

## ADDED Requirements

### Requirement: Editable two-level category tree

CheapApp SHALL provide income and expense category trees with parent categories and child subcategories, editable at both levels in Settings. Each record MUST have a stable opaque ID, editable display label, income or expense type, optional parent reference for children, and archive state; children MUST match their parent's type and MUST NOT exceed two levels.

#### Scenario: A child category is created under a compatible parent

- **WHEN** the user creates an expense parent and an expense child under it
- **THEN** both records receive stable IDs, the child stores the parent ID, and the tree remains two levels deep

#### Scenario: Incompatible or third-level child is rejected

- **WHEN** the user tries to add an income child under an expense parent or a child under an existing child
- **THEN** CheapApp rejects the request with an actionable message and preserves the existing tree

### Requirement: Minimal editable starter set

Every new profile SHALL start with 3-4 parent categories total and 3-4 child subcategories under each parent, covering both income and expense. The proposed editable default SHALL be Income (Salary, Gifts, Interest), Food (Groceries, Dining, Delivery), Home (Rent, Utilities, Supplies), and Transport (Transit, Taxi, Fuel), with all labels editable.

#### Scenario: New profile receives the proposed starter categories

- **WHEN** a new profile is created
- **THEN** its category tree contains four parents and three children per parent, including Income with its income children and the three expense parents with their children

#### Scenario: Starter labels remain editable

- **WHEN** the user renames a starter parent or child
- **THEN** the label changes while the record ID, type, parent relationship, and starter counts remain unchanged

### Requirement: Stable identity across rename and label reuse

Renaming a parent or child SHALL change only its display label and preserve its stable ID, type, parent relationship, and all Statement and Planning references. Creating a new category with a label used previously MUST assign a new ID and MUST NOT inherit the prior record's history.

#### Scenario: Reused label gets a new identity

- **WHEN** the user archives a referenced child and creates another child with the same label
- **THEN** the new child has a new stable ID and prior historical totals remain bound only to the original ID

### Requirement: Reference-safe archival and removal

Removing a category or subcategory referenced by any Statement row or Plan SHALL archive it instead of deleting it. Archiving a parent MUST make the parent and its children unavailable for new selections while leaving every existing reference resolvable. Unreferenced items MAY be deleted only after explicit confirmation; referenced records MUST never be hard-deleted.

#### Scenario: A14 rename and archive preserve historical identity

- **WHEN** the user renames a referenced subcategory, archives it, and creates another subcategory with the same label
- **THEN** all existing Statement and Plan references still resolve to the original subcategory ID and its historical totals do not move to the new record

#### Scenario: Referenced category removal archives instead of deleting

- **WHEN** the user removes a category or parent subtree that is referenced by a Statement row or a copied Plan
- **THEN** CheapApp archives the referenced item or subtree and preserves the historical links and labels

#### Scenario: Parent removal does not orphan active children

- **WHEN** the user removes a parent that has children, including a mix of referenced and unreferenced children
- **THEN** the referenced history is archived and no active child remains orphaned under a removed parent

### Requirement: Archived choices excluded from new selections

Archived parents, archived children, and children under archived parents SHALL be excluded from new-entry suggestions and selectable choices in Statement, Planning, imports, and AI proposals. Existing historical rows MUST remain displayable and MAY keep an unchanged archived category while unrelated fields are edited.

#### Scenario: Archived item disappears from new suggestions

- **WHEN** an income or expense child is archived and a user starts a new Statement row or Plan target
- **THEN** the archived item is absent from new selections while existing historical rows still show its resolved label

#### Scenario: Existing archived reference survives unrelated edit

- **WHEN** the user edits the comment or amount of an existing row whose category is archived
- **THEN** the row saves with the unchanged archived category ID and displays a replaceable-only-if-desired archived reference

### Requirement: Parent-scoped sibling labels and dependent choices

Child identity and selection SHALL be scoped by parent ID. Different parents MAY each contain a child with the same label, including `Other`, without collision. Statement and Planning choices MUST offer only active children matching the selected parent and type and MUST resolve categories by stable ID rather than label text.

#### Scenario: Different parents each have an Other child

- **WHEN** Food and Home each contain a child labeled Other and a Statement row targets Food's Other
- **THEN** the row resolves to Food's child ID without matching or colliding with Home's child

#### Scenario: Dependent choices follow type and parent

- **WHEN** the user selects an income parent while entering a new income row
- **THEN** only active income children of that parent are offered as subcategories

### Requirement: Active option queries for large category trees

Categories SHALL provide active option lookup filtered by type, optional parent, and a trimmed, case-folded text query supplied by consumers, returning stable IDs and labels in deterministic order. Queries over large trees MUST NOT impose a fixed category-count limit, mutate records, or silently omit compatible active items before the consumer applies its bounded display.

#### Scenario: Large active tree returns complete filtered candidates

- **WHEN** a profile has a large active tree with categories across both types and several parents and a consumer queries one type and parent
- **THEN** Categories returns every compatible active candidate with stable IDs and no fixed category-count cap, excludes archived items and other types or parents, and leaves records unchanged

#### Scenario: Trimmed case-folded matching preserves stored labels

- **WHEN** a consumer supplies a text query with surrounding spaces and mixed letter case in the active Russian or English locale
- **THEN** active options match case-insensitively after trimming, returned labels keep their stored display text, and no remote service request is made

### Requirement: Valid category edits preserve input

Creating or editing a category SHALL reject blank labels, unknown IDs, incompatible parent types, unsupported depth, and stale profile-session requests without modifying existing records. A rejected edit MUST show an actionable message and retain the user's entered label for correction.

#### Scenario: Blank label is rejected without data loss

- **WHEN** the user submits a category edit with a blank or whitespace-only label
- **THEN** CheapApp rejects the edit, leaves existing category records unchanged, and keeps the form available for correction
