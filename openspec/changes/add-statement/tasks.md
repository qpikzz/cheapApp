# Tasks: add-statement

All tasks are planned M1b work and remain unchecked. No Statement code or M1 tests exist during Phase 5 documentation reconciliation.

## 1. Statement row model and validation

- [ ] 1.1 Define statement rows with stable ID, income/expense type, complete date, parent/child category IDs, positive original money, original currency, stored conversion facts, optional account ID, comment, and derived tags; add unit tests for required fields.
- [ ] 1.2 Reject missing fields, blank/invalid dates, wrong type or parent category, zero/negative amounts, unknown IDs, and immutable transfer type with actionable row errors while preserving input.
- [ ] 1.3 Verify rows with archived category references display and edit unrelated fields without requiring category replacement, while new references reject archived choices.

## 2. Keyboard table workflow

- [ ] 2.1 Implement the dense grid with spare blank cells; verify Tab moves to the next editable cell, Enter validates/commits and starts a new row, and blank placeholders never create transactions.
- [ ] 2.2 Preserve focus and typed values on row validation or persistence failure; verify errors are row-level and accessible without shifting neighboring row targets.
- [ ] 2.3 Verify successful save renders the committed row and focuses a new blank row without duplicate savings or loss of keyboard position.
- [ ] 2.4 Implement immediate Income/Expense choices on blank type focus and suggestions for category, subcategory, and comment only at two trimmed characters; verify one character, Escape, blur, composition events, mixed case, duplicates, bounded display, and large category trees without a fixed tree cap.
- [ ] 2.5 Verify Tab accepts only a visibly highlighted suggestion into the current cell and advances, without auto-filling any other cell, and that direct typing, paste, Shift+Tab, Enter, Ctrl/Shift range selection, and draft duplication focus behave as specified while partial drafts never affect totals.
- [ ] 2.6 Build the active-profile saved-comment history projection excluding drafts, the current row's own comment, and other profiles; verify bounded deterministic suggestions, safe display text, updates after edits/deletes, and no network calls.

## 3. Row lifecycle, search, and periods

- [ ] 3.1 Implement intentional add (including missed transactions), edit, delete, duplicate, date move, and bounded session undo by stable row ID; verify duplicate copies stored transaction facts with a new ID and fresh metadata rather than displayed values, verify comment-only copy edits preserve conversion facts, changed date/amount/currency requests a fresh preview before save, an archived copied category waits as an unsaved draft, and all row actions leave account observations unchanged.
- [ ] 3.2 Implement comment search and derived `#tag` tokens with case-insensitive matching; verify tag filtering and that tags are never a second mutable source.
- [ ] 3.3 Implement type/category/subcategory/account/tag/date filters, column sorting, single-month and arbitrary date-range views; verify identical month names in different years remain distinct.
- [ ] 3.4 Verify profile switch, logout, or close clears undo history and rejects late statement writes from the previous profile session.
- [ ] 3.5 Implement Planning's closed-month warning for intentional add/edit/delete/duplicate/date-move/undo writes; verify a missed expense, deletion, move out of a closed month, and move into a closed month each warn, source and destination months are both checked, a batch shows one confirmation naming all affected closed months, cancel leaves rows/observations/copied plans/results unchanged, and confirm saves only requested changes and refreshes affected results.

## 4. Account, refund, and currency integration

- [ ] 4.1 Keep account references observational and verify A01: a linked expense of 500 raises expense totals by 500 while the linked manual balance remains 10,000.
- [ ] 4.2 Verify A04: an original 5,000 expense remains and a later refund is a separate income row on the refund date; verify mixed purchases use two independent rows.
- [ ] 4.3 Integrate `currencies` preview before save and persist original money plus dated conversion facts; verify A11 preserves a RUB 9,000 historical expense after a USD account revalues and A12 retains a manual offline rate.
- [ ] 4.4 Verify invalid manual rate input is rejected before save while a valid row with a missing rate persists as visibly pending/incomplete, excluded from complete totals, never zero or invented; verify resolving the saved row with a valid rate updates its facts and recomputes once without account mutation, and display-currency changes do not reprice stored rows.
- [ ] 4.5 Verify no scheduler, reopen hook, draft generator, or import/AI shortcut creates rows automatically or bypasses validation; test Q09 absence of recurring/automatic drafts and preview/explicit apply paths; verify future `data-exchange` import uses the same validation and closed-month batch warning without implementing import format here.
- [ ] 4.6 Verify complete-row totals and incomplete rows stay distinguishable: a RUB 10,000 income subtotal with a USD 100 pending expense must not appear as final surplus or an allocation base; after a manual RUB 90 per USD rate resolves the row, expense is RUB 9,000 and actual delta is RUB 1,000 once.
- [ ] 4.7 Verify Statement applies the Currencies aggregate rounding boundary: two USD 1 expenses at RUB 90.125 each display RUB 90.13 but total RUB 180.25, not RUB 180.26, and the one-kopeck difference agrees with Planning, Budget Summary, and Dashboard.

## 5. Cross-capability and review

- [ ] 5.1 Add synthetic integration tests for planning actual consumption, closed-month warnings for intentional row actions, and search/total projections; confirm cached totals are rebuildable and invalidated after row/category/currency changes.
- [ ] 5.2 Test dense-table accessibility, focus order, row error announcements, suggestion/listbox behavior with keyboard and assistive technology, and long/Unicode comments with synthetic data.
- [ ] 5.3 Update traceability, roadmap, memory, and project documentation with actual implementation and test evidence when work begins; do not mark planned scenarios as executed.
- [ ] 5.4 Run strict OpenSpec validation for this change and rerun global validation after edits.
- [ ] 5.5 Stop for human review before implementation, staging, committing, pushing, or archiving.
