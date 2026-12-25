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
- **Keyboard workflow (engineering default)**: A row is a local draft until Enter commits it. Tab moves focus to the next editable cell and carries the current cell text into the draft without saving a transaction. Enter validates the current row; on success it persists one row with a stable ID and focuses the first editable cell of the next blank spare row. On failure it keeps all draft text, shows row/cell errors, and does not create a transaction. Enter on a blank spare row or Tab through blank cells never creates a row. Persistence failure keeps the draft and states that the row was not saved.
- **Spare grid cells**: Presentation shows unused rows and cells at the bottom for visual breathing room. They are local placeholders only, are never serialized, and never appear in totals or search.
- **Row actions and duplication**: Create, edit, delete, and duplicate target explicit row IDs and go through the same validation and encrypted save path. Duplicate copies displayed values into a new row with a new stable ID, then applies normal date/order placement. Editing under active filters does not shift action targets to neighboring visible rows.
- **Undo (engineering default; OQ-012 limits open)**: Undo is a bounded, session-only stack of record-level operations (create, edit, delete, duplicate), cleared on profile switch, logout, close, or reload. It does not persist actions across sessions or imply infinite history. An undo entry stores the affected row ID and before/after record snapshot. Undo targets that ID rather than a current row position; if the restored row does not match active filters, it remains repaired in data without being shown. The exact depth remains OQ-012 and must be selected after workload measurement.
- **Search, tags, and filters**: Comments are stored verbatim. As an engineering default, user tags are whitespace-delimited tokens in the comment beginning with `#`; tag comparison is case-insensitive and tags are derived from comment text, never stored as a second editable source. Search matches comment text and derived tags case-insensitively. Filters support type, parent category, subcategory, account, tag, and date range; sorts use row columns with stable ID tie-breaking. A single-month view or arbitrary date range may be selected, and filters/sorts never mutate stored rows.
- **Account reference independence (owner/master rule, A01)**: An optional account reference must resolve to an existing stable account ID and is stored only as a link. It does not change account balance observations, holding quantities, or net worth. Editing/deleting/undoing the row also never changes the account. Statement totals and account values remain separate projections.
- **Refunds and mixed purchases (A04)**: A refund is a new income row dated on the refund date; the original expense stays unchanged. A mixed purchase is represented by two independent rows, such as groceries expense and cashback income. Row amounts remain positive with the type distinguishing direction.
- **Currency preview and stored facts**: New rows default currency to the active display currency and allow override. Before commit, the command requests a preview from `currencies` showing original amount and currency, converted result, base equivalent, rate source, effective date, nominal units, and manual-override status. On save, the row persists the original money and returned conversion facts. If no usable rate exists, the row may keep conversion status pending/incomplete, shows the missing-rate problem, and is excluded from complete converted totals; zero or an invented rate is never stored.
- **Historical reporting**: Totals use original typed amounts for the native/original grouping and stored dated facts or `currencies` display conversion over those facts for other currencies. Historical reports never reprice a row using a later rate or treat a current display selection as rewriting stored money. Repeated conversion of rounded display output is prohibited.
- **No automatic entries (Q09)**: No scheduler, draft generator, or reopen hook creates rows. Salaries, rent, and subscriptions are entered only when they occur; changed recurring amounts are just new rows. AI and import actions must preview and route through this same validation with explicit apply/confirm behavior.
- **Ordering and periods**: Dates determine ordered periods; same-date rows order deterministically by a stable tie-breaker (for example creation timestamp plus ID). Period boundaries operate on stored calendar dates. Closed-month warnings belong to `planning`; they must not block recording real expenses.

## Ownership Boundaries

- `statement` owns row records, required-field validation, keyboard/table behavior contract, duplicate/delete/undo state, comment/tag derivation, search/filter/sort projections, and row totals.
- `categories` owns category records, active-choice rules, archive transitions, and ID resolution. Statement never keeps a second mutable category tree.
- `currencies` owns preview, rate selection, conversion formula, precision/rounding, pending/incomplete semantics, and display conversion facts. Statement stores the facts it receives.
- `accounts` owns observations, holding quantities, and valuations. A Statement account link never calls a balance mutation.
- `planning` and `dashboard` consume actual rows and totals for plan-vs-actual, spending, and budget indicators; they do not own row data.
- `profile-storage` encrypts and safely replaces the profile payload; `profiles` supplies session isolation and cancellation. `data-exchange` and `ai-assistant` must use the same statement validation rather than direct payload writes.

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

Cached search indexes and totals are rebuildable derived data and are invalidated when rows, categories, conversion facts, or display settings change.

## Error Paths and Edge Cases

- Incomplete or invalid row on Enter: show cell/row errors, preserve every typed value and focus context, create no row.
- Missing rate: show pending/incomplete preview state; never substitute zero; complete totals exclude unresolved rows and visibly report incompleteness.
- Persistence or profile-switch failure: state that the row was not saved, keep the draft available if the session remains, and reject late saves from the previous profile generation.
- Delete/duplicate/undo under active filters: operate by row ID and restore by ID; filtered visibility is reevaluated after the operation.
- Row matches search only through a tag token: tag edit removes it from tag filter results without deleting the row.
- Same month name in different years: year is stored and shown; date-range filtering treats them as distinct periods.
- Archived category on an existing row: allow display and unrelated edits; new rows/imports/AI proposals cannot choose archived items.
- Duplicate amount/date/comment: allowed because rows are distinct events with different stable IDs; imports perform separate duplicate checks.

## Open Decisions

- **OQ-012 Edit and undo limits**: Exact session stack depth and whether grouped cleanup actions exist remain open. The design requires bounded memory, ID-based undo, session isolation, and honest messaging until workload measurement selects the limit.
- **OQ-004 Calendar and time-zone policy**: Statement stores unambiguous calendar dates and instants separately. Profile time-zone behavior for close boundaries and timestamp display remains owned by the profile policy.
- No other open item blocks authoring; planning closed-month warnings are a consumer responsibility.

## Risks / Trade-offs

- Session-only undo is simple and privacy-preserving but cannot recover edits after exit; profile backups and explicit confirmation provide a different recovery layer.
- Allowing pending conversion rows preserves entry work offline while requiring visible incomplete totals.
- Derived tags inside comments avoid duplicate mutable state but depend on stable documented tokenization.
- Dense grid editing can have accessibility complexity; keyboard focus, row errors, and blank placeholder semantics must be verified before implementation is accepted.
- AI/import reuse is essential; any direct-write shortcut would bypass validation and account independence.
