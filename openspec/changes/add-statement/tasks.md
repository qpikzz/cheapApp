# Tasks: add-statement

All tasks are planned M1b work and remain unchecked. No Statement code or M1 tests exist during Phase 3 documentation authoring.

## 1. Statement row model and validation

- [ ] 1.1 Define statement rows with stable ID, income/expense type, complete date, parent/child category IDs, positive original money, original currency, stored conversion facts, optional account ID, comment, and derived tags; add unit tests for required fields.
- [ ] 1.2 Reject missing fields, blank/invalid dates, wrong type or parent category, zero/negative amounts, unknown IDs, and immutable transfer type with actionable row errors while preserving input.
- [ ] 1.3 Verify rows with archived category references display and edit unrelated fields without requiring category replacement, while new references reject archived choices.

## 2. Keyboard table workflow

- [ ] 2.1 Implement the dense grid with spare blank cells; verify Tab moves to the next editable cell, Enter validates/commits and starts a new row, and blank placeholders never create transactions.
- [ ] 2.2 Preserve focus and typed values on row validation or persistence failure; verify errors are row-level and accessible without shifting neighboring row targets.
- [ ] 2.3 Verify successful save renders the committed row and focuses a new blank row without duplicate savings or loss of keyboard position.

## 3. Row lifecycle, search, and periods

- [ ] 3.1 Implement create, edit, delete, duplicate, and bounded session undo by stable row ID; verify duplicate gets a new ID and delete/undo under active filters restores data correctly without showing rows outside filters.
- [ ] 3.2 Implement comment search and derived `#tag` tokens with case-insensitive matching; verify tag filtering and that tags are never a second mutable source.
- [ ] 3.3 Implement type/category/subcategory/account/tag/date filters, column sorting, single-month and arbitrary date-range views; verify identical month names in different years remain distinct.
- [ ] 3.4 Verify profile switch, logout, or close clears undo history and rejects late statement writes from the previous profile session.

## 4. Account, refund, and currency integration

- [ ] 4.1 Keep account references observational and verify A01: a linked expense of 500 raises expense totals by 500 while the linked manual balance remains 10,000.
- [ ] 4.2 Verify A04: an original 5,000 expense remains and a later refund is a separate income row on the refund date; verify mixed purchases use two independent rows.
- [ ] 4.3 Integrate `currencies` preview before save and persist original money plus dated conversion facts; verify A11 preserves a RUB 9,000 historical expense after a USD account revalues and A12 retains a manual offline rate.
- [ ] 4.4 Verify missing rates produce visible pending/incomplete status and exclusion from complete totals, never zero or an invented rate; verify display-currency changes do not reprice stored rows.
- [ ] 4.5 Verify no scheduler, reopen hook, draft generator, or import/AI shortcut creates rows automatically or bypasses validation; test Q09 absence of recurring/automatic drafts and preview/explicit apply paths.

## 5. Cross-capability and review

- [ ] 5.1 Add synthetic integration tests for planning actual consumption and search/total projections, and confirm cached totals are rebuildable and invalidated after row/category/currency changes.
- [ ] 5.2 Test dense-table accessibility, focus order, row error announcements, and long/Unicode comments with synthetic data.
- [ ] 5.3 Update traceability, roadmap, memory, and project documentation with actual implementation and test evidence when work begins; do not mark planned scenarios as executed.
- [ ] 5.4 Run strict OpenSpec validation for this change and rerun global validation after edits.
- [ ] 5.5 Stop for human review before implementation, staging, committing, pushing, or archiving.
