# Design: add-categories

## Context

Categories are the stable reference target for every Statement row and every Plan target. The legacy workbook matched rows by subcategory text, so renaming or reusing a label merged unrelated history. CheapApp replaces text matching with stable IDs while keeping labels freely editable. Q04 limits setup burden; Q05 requires archival rather than destructive deletion when history references an item.

## Goals / Non-Goals

**Goals:**

- Model income and expense trees with parents and children at exactly two levels.
- Provide a small editable seed set that covers both income and expense.
- Preserve history across label renames, archival, and label reuse through stable IDs.
- Keep archived items resolvable for historical display but unavailable for new selections.
- Keep sibling labels scoped by parent so different parents can each have an `Other` child.

**Non-Goals:**

- No category budgets, allocation calculations, or plan-target arithmetic; `planning` owns those.
- No automatic recategorization of historical rows when an item is archived or renamed.
- No label-as-key matching, no implicit parent creation from a label, and no third hierarchy level.
- No financial-band category type (OQ-007 remains separate and post-MVP unless confirmed).
- No implementation, migration code, or executed M1 tests in this authoring phase.

## Decisions

- **Stable identity (owner direction via Q05 and A14)**: Each category and subcategory is a record with an opaque stable `id`, `kind` (`income` or `expense`), editable `label`, nullable `parent_id`, and `archived` state. Parents have no `parent_id`; children point to one parent. Consumers store and validate `id`, never the label.
- **Two-level hierarchy and type consistency (engineering default)**: A child MUST reference a parent of the same `kind`. A child of a child is rejected. `kind` is immutable on an existing record because changing it would silently reclassify historical income or expense. Re-parenting is not an MVP requirement and MUST NOT bypass reference or type validation if later added.
- **Starter configuration (owner limits plus proposed default)**: Q04 fixes 3-4 parent categories total and 3-4 children under each, covering income and expense. The master specification's proposed editable seed is adopted as the engineering default: Income (Salary, Gifts, Interest), Food (Groceries, Dining, Delivery), Home (Rent, Utilities, Supplies), and Transport (Transit, Taxi, Fuel). This is 4 parents and 3 children each. Labels remain editable and the default is not an owner-locked vocabulary.
- **Rename behavior**: Editing a label updates only display text. The ID, parent relationship, kind, archive state, and all Statement and Plan references stay unchanged. Projections resolve the current label for live display while historical totals still group by ID.
- **Archival and removal (owner direction via Q05)**: Archiving is non-destructive and sets `archived = true`. If an individual item or any item in its subtree is referenced by a Statement row or Plan, removal in Settings archives the affected item/subtree instead of deleting it. Referenced records are never hard-deleted. Historical rows and plans continue to resolve an archived ID and its snapshot label if needed.
- **Archiving a parent (engineering default)**: Archiving a parent archives the parent and its children in one operation so no active child is left under an unavailable parent. Existing references remain valid. Each record retains its own archive flag so a future restore design can distinguish explicit child state.
- **Unreferenced deletion (engineering default)**: An unreferenced leaf may be deleted after explicit confirmation. Removing an unreferenced parent requires confirmation to remove its unreferenced subtree. If any descendant is referenced, the removal action archives the whole subtree instead of deleting records.
- **Archived availability**: New Statement rows, new Plan targets, imports, and AI proposals MUST NOT select an archived item or a child whose parent is archived. Existing rows and plans MAY keep and display an archived reference; editing unrelated fields of an existing row does not require replacing it. Choosing a replacement requires an active compatible item. Restoring archived items is not required in the MVP; a reused active label gets a new ID.
- **Active option queries for large trees (R5.1)**: Categories provides an option lookup filtered by `kind`, optional `parent_id`, and the consumer's text query. The query is trimmed and case-folded against the active Russian or English locale, preserves each returned item's stored display label, returns stable IDs in deterministic order, and excludes archived items, wrong kinds, and wrong parents. It performs no mutation and makes no remote request. Queries over large trees must return every compatible active candidate without a fixed category-count cap or silent omission; consumers such as Statement own the visibly bounded suggestion list, two-character activation threshold, and presentation.
- **Sibling and reuse rules**: Child labels are scoped by `parent_id`. Different parents may each contain an `Other` child with distinct IDs. Labels may be reused after archival, and a newly created item always receives a new ID. Any duplicate active sibling labels are resolved by ID; the UI should show parent context and may warn, but labels are not relationship keys.
- **Validation and errors**: Blank or whitespace-only labels, missing or wrong-kind parents, unsupported depth, unknown IDs, and invalid new selections are rejected with an actionable message. No server or remote category catalog is used.

## Ownership Boundaries

- `categories` owns category/subcategory records, hierarchy invariants, starter seeding, rename and archive transitions, removal classification, and archived/active resolution metadata.
- `statement` owns row references, new-row selection rules, suggestion triggering/display bounds, and historical row display; it consumes category IDs and active option queries rather than maintaining a second label tree.
- `planning` owns plan targets and copied plan references; it consumes the same IDs and archived resolution.
- `personalization` owns Settings presentation, active locale, themes, and profile-scoped preference layout; category controls call `categories` commands and do not store labels separately.
- `profile-storage` owns encrypted serialization, migration, and safe replacement. `profiles` scopes the tree to one encrypted profile.
- `ai-assistant` and `data-exchange` must validate through the same category command contract and must not create archived selections.

## Data Flow and Relationships

```text
Settings (create / rename / archive / remove)
        |
        v
categories validation
  - two levels, matching kind, nonblank label
  - reference check across Statement rows and Plans
  - deletion vs archival decision
        |
        v
Profile payload (category records with stable IDs)
        |
        +--> active choices for Statement / Planning by kind, parent, and trimmed case-folded query
        +--> complete deterministic candidates for large trees; consumer bounds only display
        +--> resolver by ID for historical rows and plans
        +--> rebuildable projections grouped by ID
```

Relationship sketch:

```text
Category (parent, kind=expense, archived=false)
  |-- Category (child, parent_id, kind=expense, archived=false)
  |-- Category (child, parent_id, kind=expense, archived=true)
```

References from consumers point only to the category `id`. Derived labels and grouped totals are rebuildable projections, not second mutable sources of truth.

## Error Paths and Edge Cases

- Missing parent or parent of the opposite kind: reject creation or new selection; keep dialog input editable.
- Attempt to create a third level: reject with a two-level hierarchy message.
- Remove a referenced child: archive it and report that history retains the item.
- Remove a parent with mixed referenced and unreferenced children: archive the parent subtree; do not delete referenced descendants or orphan active children.
- Archive a parent with active children: archive the subtree in one operation; existing Statement and Plan references stay resolvable.
- Existing row references an archived item: allow display, totals, and unrelated edits; reject selecting an archived replacement for a new reference.
- Recreate the same visible label after archival: create a new ID and keep prior totals under the old ID.
- Label edit collision: allow display reuse by ID and surface parent context where helpful; never rewrite references by matching text.
- Large-tree query edge cases: a query for one type/parent returns every matching active candidate with no fixed count cap; wrong kinds/parents and archived items are excluded; surrounding spaces are trimmed for matching while stored labels remain intact; mixed case matches case-insensitively in Russian and English; no records mutate and no remote request occurs. Statement's two-character threshold and bounded suggestion display are consumer behavior, not a Categories truncation limit.
- Profile switch while editing Settings: cancel or discard stale category commands through the profile session boundary.

## Open Decisions

- No new owner product decision is required for the Q04/Q05 behavior. The exact default labels and duplicate-label warning are reviewable engineering defaults.
- `OQ-007` optional financial-band semantics remains separate from transaction categories and does not block this change.
- `OQ-012` edit/undo limits belongs to Statement row actions and does not alter category identity or archival.

## Risks / Trade-offs

- Hiding archived choices may make an old item seem missing; historical resolution and clear archive status in Settings mitigate confusion.
- Cascading archive of a parent reduces orphaned choices but marks children unavailable; independent archive flags retain information for later restore design.
- Labels remain editable and may repeat, so all consumers must never use label text as identity.
- Keeping archived records grows the encrypted payload over time; acceptable for typical personal data and safer than breaking history.

## Verification Approach

Planned tests cover starter counts and types, parent/child invariants, rename and label-reuse ID preservation, archive resolution from Statement and Planning references, exclusion from new choices, removal classification for leaves and subtrees, duplicate `Other` labels under different parents, archived row rendering, and complete filtered option queries over large synthetic trees using Russian/English mixed-case and whitespace input. These are future M1b synthetic-fixture tests, not executed tests of this documentation change.
