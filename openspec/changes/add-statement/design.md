# Design: add-statement

## Context

Statement is the main operation-entry surface. Its rows are recorded income and expense events, not balance corrections and not transfers. Fast keyboard entry must coexist with reliable references, visible currency facts, and safe actions under active search, filters, sorting, and periods. B0 has no Statement UI or domain module.

## Goals / Non-Goals

**Goals:**

- Provide a dense, accessible table with predictable Tab and Enter behavior and spare blank cells.
- Validate every committed row before encrypted persistence and preserve input on failure.
- Keep optional account references observational only and treat refunds as separate income rows.
- Support search, filters, sorting, periods, duplicate, delete, edit, and bounded session undo.
- Persist original money and dated conversion facts supplied by `currencies`.

**Non-Goals:**

- No transfer type, internal transfer rows, scheduled/recurring entries, automated drafts, receipt photos, or split editor.
- No mutation of account balances or holdings quantities.
- No currency conversion formula, category hierarchy, plan comparison, or export/import format ownership.
- No infinite undo history and no cross-session undo log.

## Decisions

- **Row model**: Each row has a stable `id`, `type` (`income` or `expense` only), full calendar `date` (`YYYY-MM-DD`), parent `category_id`, child `subcategory_id`, positive exact-decimal original `amount`, original `currency`, stored `conversion_facts`, nullable `account_id`, `comment`, and derived searchable tags. Creation/update timestamps use ISO instants with offsets. An income or expense row cannot switch to a transfer type.
- **Validation**: Required fields are type, full date, valid parent category, valid child subcategory belonging to that parent, compatible kind, and amount greater than zero. A child under an archived parent, a type mismatch, unknown ID, blank date, or zero/negative amount is rejected before persistence. Archived category IDs remain valid for unchanged historical references. Row-level errors describe the field and keep the row editable.
- **Calendar dates**: Transaction dates are calendar dates, not time-zone-shifted instants. Year information is always stored and displayed for periods and searches so month names from different years cannot collide. Profile time-zone behavior remains OQ-004 and must not change a saved calendar date during display.
- **Keyboard workflow (R5.1)**: The grid is full-width, dense, and six columns with spare blank rows. A row is a local draft until Enter commits it. Direct typing and paste populate editable cells without saving; Tab and Shift+Tab move between cells; Shift+Tab reverses focus; Enter validates and commits; Ctrl or Shift range selection targets draft cells without partial commits. Tab on a cell with a visibly highlighted suggestion accepts that suggestion into only the current cell and advances; without a highlighted suggestion it advances without replacing input. Partial drafts never enter totals or search. Enter on a blank spare row or navigating blank cells never creates a row. Persistence failure keeps the draft and states that the row was not saved.
- **Immediate type choice and bounded suggestions**: Focusing a blank row's type cell immediately offers Income and Expense; choosing one sets only that cell. Category, subcategory, and comment matching begins only after two trimmed characters. Queries respect active input composition, trim surrounding spaces, and use case-folded matching while preserving typed or saved display text. Category and subcategory candidates come from Categories' active type/parent query and exclude archived items; comment candidates come from saved profile history. Results are deduplicated for matching, visibly bounded, deterministic, and never impose a fixed category-count limit. Suggestions hide when trimmed input returns to one character, on Escape, or on blur. Selection fills only the chosen cell and never auto-fills date, amount, currency, type, or other cells.
- **Profile-scoped comment history**: Comment history is a rebuildable local projection of the active profile's saved Statement comments. Unsaved draft values, the current row's own saved comment, and every other profile's comments are excluded. Matching starts at two trimmed characters, trim/case folds for comparison, deduplicates to a safe saved display form, and sends nothing to any service. Editing or deleting saved rows updates subsequent history. No separate cloud history or cross-profile cache exists.
- **Spare grid cells**: Presentation shows unused rows and cells at the bottom for visual breathing room. They are local placeholders only, are never serialized, and never appear in totals or search.
- **Row actions and duplication**: Create, edit, delete, and duplicate target explicit row IDs and go through the same validation and encrypted save path. Duplicating a draft copies only its entered cells without committing and returns focus to the invoking cell. Duplicating a stored row copies stored transaction facts (type, full date, parent and child category IDs, positive original amount and currency, stored conversion facts including source, effective date, nominal, rate, and policy version, optional account ID, and comment) into a new row with a new stable ID and fresh creation metadata, then applies normal date/order placement. It never copies displayed/formatted values, screen totals, or identity metadata; changing the copy's date, amount, or currency requests a fresh preview and recomputes conversion facts before save, and a copied archived category stays an unsaved draft until an active compatible category is selected. Editing under active filters does not shift action targets to neighboring visible rows.
- **Undo (engineering default; OQ-012 limits open)**: Undo is a bounded, session-only stack of record-level operations (create, edit, delete, duplicate), cleared on profile switch, logout, close, or reload. It does not persist actions across sessions or imply infinite history. An undo entry stores the affected row ID and before/after record snapshot. Undo targets that ID rather than a current row position; if the restored row does not match active filters, it remains repaired in data without being shown. The exact depth remains OQ-012 and must be selected after workload measurement.
- **Search, tags, and filters**: Comments are stored verbatim. As an engineering default, user tags are whitespace-delimited tokens in the comment beginning with `#`; tag comparison is case-insensitive and tags are derived from comment text, never stored as a second editable source. Search matches comment text and derived tags case-insensitively. Filters support type, parent category, subcategory, account, tag, and date range; sorts use row columns with stable ID tie-breaking. A single-month view or arbitrary date range may be selected, and filters/sorts never mutate stored rows.
- **Account reference independence (owner/master rule, A01)**: An optional account reference must resolve to an existing stable account ID and is stored only as a link. It does not change account balance observations, holding quantities, or net worth. Editing/deleting/undoing the row also never changes the account. Statement totals and account values remain separate projections.
- **Refunds and mixed purchases (A04)**: A refund is a new income row dated on the refund date; the original expense stays unchanged. A mixed purchase is represented by two independent rows, such as groceries expense and cashback income. Row amounts remain positive with the type distinguishing direction.
- **Currency preview and stored facts**: New rows default currency to the active display currency and allow override. Before commit, the command requests a preview from `currencies` showing original amount and currency, converted result, base equivalent, rate source, effective date, nominal units, and manual-override status. On save, the row persists the original money and returned conversion facts. Invalid supplied conversion input is rejected before save; a valid saved row with no usable rate keeps conversion status pending/incomplete, shows the missing-rate problem, and is excluded from complete converted totals: zero or an invented rate is never stored. Resolving that row with an explicit valid rate updates its stored conversion facts once and recomputes affected projections once, with no duplicate row or account mutation. Consumers must treat known subtotals containing incomplete rows as partial, never as final surplus or an allocation base, and must not act on a pending input as if it were valid.
- **Historical reporting**: Totals use original typed amounts for the native/original grouping and stored dated facts or `currencies` display conversion over those facts for other currencies. Historical reports never reprice a row using a later rate or treat a current display selection as rewriting stored money. Repeated conversion of rounded display output is prohibited.
- **Aggregate rounding agreement**: Statement computes listed totals from exact unrounded row amounts and stored dated conversion facts, applying the Currencies aggregate rounding boundary once at the final target boundary rather than summing displayed rounded rows. Statement, Planning, Budget Summary, and Dashboard must agree on aggregate values for the same rows and period (for example, two USD 1 expenses at RUB 90.125 each display RUB 90.13 per row yet aggregate to RUB 180.25, not RUB 180.26), and the UI visibly explains any one-minor-unit difference from displayed row sums.
- **No automatic entries (Q09)**: No scheduler, draft generator, or reopen hook creates rows. Salaries, rent, and subscriptions are entered only when they occur; changed recurring amounts are just new rows. AI and import actions must preview and route through this same validation with explicit apply/confirm behavior.
- **Ordering and periods**: Dates determine ordered periods; same-date rows order deterministically by a stable tie-breaker (for example creation timestamp plus ID). Period boundaries operate on stored calendar dates.
- **Closed-month row actions**: Closure and recalculating summaries never create, edit, or delete Statement rows. Intentional add, edit, delete, duplicate, date move, undo, and future `data-exchange` import route through Planning's closed-month warning before save. A date change checks both source and destination months; a batch uses one confirmation naming every affected closed month. Cancellation leaves rows, account observations, copied plans, and derived results unchanged. Confirmation applies only the requested changes, refreshes affected results, and preserves account observations and copied plans; a warning never blocks a confirmed missed expense. Future import formats and mappings remain owned by `add-data-exchange` and are not populated here.

## Ownership Boundaries

- `statement` owns row records, required-field validation, keyboard/table behavior, immediate type choices, bounded suggestion and comment-history presentation, draft duplication focus, duplicate/delete/undo state, comment/tag derivation, search/filter/sort projections, and row totals.
- `categories` owns category records, active option queries over large trees, archive transitions, and ID resolution. Statement never keeps a second mutable category tree.
- `currencies` owns preview, rate selection, conversion formula, precision/rounding, pending/incomplete semantics, and display conversion facts. Statement stores the facts it receives.
- `accounts` owns observations, holding quantities, and valuations. A Statement account link never calls a balance mutation.
- `planning` and `dashboard` consume actual rows and totals for plan-vs-actual, spending, and budget indicators; they do not own row data. Planning supplies closed-month status and warning semantics for intentional row actions affecting closed months.
- `profile-storage` encrypts and safely replaces the profile payload; `profiles` supplies session isolation and cancellation. `data-exchange` and `ai-assistant` must use the same statement validation rather than direct payload writes; `data-exchange` import must also use the closed-month batch confirmation contract. `personalization` supplies localized labels, accessible names, themes, keyboard hints, and shell layout; Statement owns input matching and focus behavior within the grid.

## Data Flow

```text
Keyboard cell input
  -> local row draft (Tab moves between cells; no persistence)
  -> Enter: validate shape and required fields
  -> categories: active/historical ID and type/parent check
  -> currencies: preview original -> base/display with dated rate facts
  -> application command: validate whole row
  -> profile-storage: encrypted atomic save
  -> statement projections: rows, search index, period totals (rebuildable)
  -> UI: preserve focus, start blank spare row, or show row-level errors
```

Reporting flow:

```text
Stored row + conversion facts
  -> filter by date/type/category/account/tag/search
  -> incomplete rows flagged separately
  -> statement totals / planning actuals / dashboard spending projections
```

Closed-month write flow:

```text
Intentional add/edit/delete/duplicate/date move/undo/future import
  -> ask Planning for closed status of affected source and destination months
  -> if any closed month: one warning naming all affected months in a batch
  -> cancel: no change; confirm: validate and save only requested changes
  -> refresh affected projections; closure/recalculation itself never mutates rows
```

Cached search indexes and totals are rebuildable derived data and are invalidated when rows, categories, conversion facts, or display settings change.

## Error Paths and Edge Cases

- Incomplete or invalid row on Enter: show cell/row errors, preserve every typed value and focus context, create no row.
- Suggestion edge cases: blank type focus offers both type choices once; one trimmed character shows no category/subcategory/comment matches; two trimmed characters may open bounded matches; Escape, blur, or backspace to one hides them without erasing typed input; composition updates and mixed case respect the active locale; duplicate events never create duplicate suggestions or auto-fill other cells.
- Missing rate: show pending/incomplete preview state; never substitute zero; complete totals exclude unresolved rows and visibly report incompleteness.
- Persistence or profile-switch failure: state that the row was not saved, keep the draft available if the session remains, and reject late saves from the previous profile generation.
- Delete/duplicate/undo under active filters: operate by row ID and restore by ID; filtered visibility is reevaluated after the operation.
- Row matches search only through a tag token: tag edit removes it from tag filter results without deleting the row.
- Same month name in different years: year is stored and shown; date-range filtering treats them as distinct periods.
- Archived category on an existing row: allow display and unrelated edits; new rows/imports/AI proposals cannot choose archived items.
- Closed-month warning cancelled or batch cancelled: leave rows, account observations, copied plans, and derived results unchanged; one batch confirmation names every affected closed month.
- Duplicate amount/date/comment: allowed because rows are distinct events with different stable IDs; imports perform separate duplicate checks.

## Open Decisions

- **OQ-012 Edit and undo limits**: Exact session stack depth and whether grouped cleanup actions exist remain open. The design requires bounded memory, ID-based undo, session isolation, and honest messaging until workload measurement selects the limit.
- **OQ-004 Calendar and time-zone policy**: Statement stores unambiguous calendar dates and instants separately. Profile time-zone behavior for close boundaries and timestamp display remains owned by the profile policy.
- No other open item blocks authoring; Planning owns the closed-month warning contract, and Statement applies it to intentional row actions.

## Risks / Trade-offs

- Session-only undo is simple and privacy-preserving but cannot recover edits after exit; profile backups and explicit confirmation provide a different recovery layer.
- Allowing pending conversion rows preserves entry work offline while requiring visible incomplete totals.
- Derived tags inside comments avoid duplicate mutable state but depend on stable documented tokenization.
- Dense grid editing can have accessibility complexity; keyboard focus, row errors, and blank placeholder semantics must be verified before implementation is accepted.
- AI/import reuse is essential; any direct-write shortcut would bypass validation and account independence.
