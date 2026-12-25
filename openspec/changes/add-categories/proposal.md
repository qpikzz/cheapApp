# Proposal: add-categories

## Why

Spreadsheet categories keyed by label mix unrelated groups when labels are renamed or reused. CheapApp needs a small editable starter category set with stable identity so Statement rows and Plans remain attached to the same category through renames and removal. Owner decisions Q04 and Q05 require a minimal starting configuration and archival of referenced categories to preserve history.

## What Changes

- Add two-level income and expense category trees editable at both parent and child levels in Settings.
- Start each new profile with 3-4 parent categories total and 3-4 child subcategories under each parent, covering income and expense.
- Give every parent and child a stable opaque ID, editable display label, type, optional parent reference for children, and archive state.
- Keep renames bound to the existing ID and keep historical references across Statement and Planning resolvable after archival.
- Exclude archived items from new-entry suggestions while retaining their historical display and links.
- Allow a new category to reuse an archived label without inheriting the old ID or history, and keep child labels scoped by parent ID.
- Do not implement Settings UI, domain code, or tests for M1b during this Phase 3 documentation change.

## Capabilities

### New Capabilities

- `categories`: Editable two-level income and expense category trees, minimal starter set, stable identity across renames, archival of referenced items, and scoped dependent choices for consumers.

## Non-Goals

- No three-or-more-level hierarchy and no movement of referenced items between parents or between income and expense.
- No deletion of items referenced by Statement rows or Plans.
- No financial-band categories or wealth-target semantics; those remain separate and unresolved.
- No Statement, Planning, or Settings screen implementation is authorized here.

## Dependencies

- Owner decisions Q04 and Q05 and acceptance example A14.
- `add-profiles` scopes category configuration per profile; `add-profile-storage` owns encrypted persistence and migration.
- `add-statement` and future `add-planning` consume category IDs, dependent choices, and archived-item resolution.
- Future `add-ai-assistant` and `add-data-exchange` mutations must use the same validation and preview/confirmation paths as direct entry.

## Impact

Future M1b implementation adds category domain records and validation, Settings controls, and category reference resolution. This change updates only OpenSpec and project documentation. All planned tests use synthetic category names and IDs; no real user data is required.
