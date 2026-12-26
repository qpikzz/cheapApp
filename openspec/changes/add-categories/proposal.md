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
- Provide active category option queries filtered by type, optional parent, and a trimmed, case-folded text query from the active locale, preserving stored labels and returning all compatible active candidates with stable IDs in deterministic order so large trees are never silently truncated by a fixed category-count cap before consumers apply their bounded suggestion display.
- Reconcile R5.1 Statement suggestion queries and localization boundaries without changing category identity or archival behavior.
- Do not implement Settings UI, domain code, or tests for M1b during this Phase 5 documentation update.

## Capabilities

### New Capabilities

- `categories`: Editable two-level income and expense category trees, minimal starter set, stable identity across renames, archival of referenced items, active option queries over large trees, and scoped dependent choices for consumers.

## Non-Goals

- No three-or-more-level hierarchy and no movement of referenced items between parents or between income and expense.
- No deletion of items referenced by Statement rows or Plans.
- No financial-band categories or wealth-target semantics; those remain separate and unresolved.
- No Statement, Planning, or Settings screen implementation is authorized here.

## Dependencies

- Owner decisions Q04 and Q05 and acceptance example A14; R5.1 Statement large-tree suggestion behavior.
- `add-profiles` scopes category configuration per profile; `add-profile-storage` owns encrypted persistence and migration.
- `add-statement` and `add-planning` consume category IDs, active option queries, dependent choices, and archived-item resolution; Statement begins matching only after two trimmed characters and owns its bounded dropdown presentation.
- `add-ai-assistant` and `add-data-exchange` mutations must use the same validation and preview/confirmation paths as direct entry.
- `add-personalization` supplies the active Russian/English locale, Settings layout, accessible labels, and themes; Categories owns category records and query semantics.

## Impact

Future M1b implementation adds category domain records, validation, active option query behavior for large trees, Settings controls, and category reference resolution. This change updates only OpenSpec and project documentation. All planned tests use synthetic category names, large synthetic trees, and IDs; no real user data, remote catalog, or provider is required.
