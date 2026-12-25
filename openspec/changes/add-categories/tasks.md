# Tasks: add-categories

All tasks are planned M1b work and remain unchecked. No category code or M1 test exists during Phase 3 documentation authoring.

## 1. Category model and starter set

- [ ] 1.1 Define category records with stable ID, editable label, income/expense kind, nullable parent reference, and archive state; add pure validation tests for required fields and two-level invariants.
- [ ] 1.2 Seed new profiles with 3-4 parents total and 3-4 children each using the proposed editable starter set; verify counts, income and expense coverage, and that seeding does not run twice on reopen.
- [ ] 1.3 Enforce matching parent/child kind, reject third-level children, and reject immutable kind changes that would reclassify history; verify each rejection with unit tests.

## 2. Rename, label reuse, and scoping

- [ ] 2.1 Implement parent and child creation and label editing without changing stable IDs; verify historical Statement and Plan references still resolve after rename.
- [ ] 2.2 Create a new category with a reused label after archival and verify a new ID is issued without inheriting prior totals.
- [ ] 2.3 Support child labels scoped by parent ID, including an `Other` child under different parents, and verify choices resolve without label collisions.

## 3. Archive and removal lifecycle

- [ ] 3.1 Implement reference checks across Statement rows and Plans, including copied plans; verify referenced leaves and parents can only be archived, never hard-deleted.
- [ ] 3.2 Implement archiving a parent as a subtree operation and prevent orphaned active children; verify historical references remain resolvable.
- [ ] 3.3 Implement confirmed deletion of unreferenced leaves and subtrees and confirm mixed referenced/unreferenced subtrees archive rather than delete descendants.
- [ ] 3.4 Exclude archived items and children under archived parents from new Statement, Planning, import, and AI proposal choices; verify archived references remain editable for unrelated row fields.
- [ ] 3.5 Exercise A14 with a referenced subcategory rename, archive, and same-label replacement; verify historical totals stay bound to the original ID.

## 4. Consumer integration and errors

- [ ] 4.1 Expose active category queries by kind and parent plus historical resolution by ID for Statement and Planning; verify archived choices never appear in new-entry suggestions.
- [ ] 4.2 Test actionable errors for blank labels, missing/wrong-kind parents, unsupported depth, unknown IDs, and stale profile sessions; verify input is preserved after rejection.
- [ ] 4.3 Add integration fixtures combining archived categories with Statement totals and copied Plan references using synthetic data only.

## 5. Documentation and review

- [ ] 5.1 Update traceability, roadmap, memory, and project documentation with actual implementation and test evidence when work begins; do not mark planned scenarios as executed.
- [ ] 5.2 Run strict OpenSpec validation for this change and rerun the global validation command after edits.
- [ ] 5.3 Stop for human review before implementation, staging, committing, pushing, or archiving.
