# Progress: add-statement

- **Change ID**: `add-statement`
- **Phase**: `in progress`
- **Timestamp**: `2026-12-25T11:41:36+05:00`
- **Objective**: Author the M1b Statement delta specification covering Q09, A01, A04, A11, A12, keyboard entry, currency facts, and reference safety without implementing product code.

## Last verified result

Artifacts authored during Phase 3 documentation work; strict validation passed as recorded in the verification update below. No Statement code or M1 tests exist.

## Work completed

- Authored `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/statement/spec.md`.
- Covered required fields, dense keyboard workflow, spare blank cells, row actions and bounded session undo, search/filter/sort/date periods, dependent category choices, account-link independence, refunds, currency preview/stored facts, pending rates, and absence of recurring entries or drafts.
- Defined boundaries with categories, currencies, accounts, planning, dashboard, profile storage, AI, and data exchange, and left OQ-012 undo limits open.

## Files changed in this step

- `openspec/changes/add-statement/proposal.md`
- `openspec/changes/add-statement/design.md`
- `openspec/changes/add-statement/tasks.md`
- `openspec/changes/add-statement/specs/statement/spec.md`
- `openspec/changes/add-statement/progress.md` (this file)

## Exact commands and outcomes

- Verified in the final verification update below.

## Task IDs touched

All tasks in `tasks.md` remain planned and unchecked; this phase only authored change artifacts.

## Skipped checks and reasons

- Statement implementation and executed M1 tests are skipped because Phase 3 authorizes documentation only.
- A01, A04, A11, Q09, and keyboard scenarios are planned acceptance behavior, not executed tests until M1b implementation exists.

## Open risks and next action

Currency pending-state totals and row ID-based undo under filters need implementation verification; all consumers must reuse statement validation. Next: reconcile project docs, traceability, and memory; rerun validation after documentation changes; stop for human review before any Git action.

## Phase 3 verification update (historical)

- `npm run openspec -- validate add-statement --type change --strict --no-interactive` — passed ("Change 'add-statement' is valid").
- At that Phase 3 point, `npm run validate:specs` passed all 9 then-populated changes and failed only for the 8 then-placeholder changes with "Change must have at least one delta. No deltas found." This result is superseded by the Phase 4 update below.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed.
- Requirement body lengths were checked under 500 characters; no over-limit body was reported. No application source changed; all planned implementation tasks remain unchecked.

## Git state (Phase 4)

Branch `main` at `853ed67` tracking `origin/main` (equal). Phase 4 edits are unstaged/untracked; nothing staged, committed, pushed, archived, or implemented. Stop for human review before any Git action.

## Phase 4 review corrections and verification (2026-12-25)

- Applied R1/R3/R4 corrections in `design.md`, `tasks.md`, and `specs/statement/spec.md`: duplication copies stored transaction facts with fresh metadata and requires a fresh preview when date/amount/currency changes while archived copied categories stay unsaved drafts; saved rows stay distinct from invalid rate input, expose pending/incomplete conversion, resolve once without duplicate rows or account mutation, and never present known partial subtotals as final surplus; aggregate totals round once from exact unrounded facts at the final boundary and agree with other consumers with a visible explanation of any one-minor-unit row-sum difference.
- Per-change strict validation: `npm run openspec -- validate add-statement --type change --strict --no-interactive` — passed ("Change 'add-statement' is valid").
- Global `npm run validate:specs` — this change passed; overall 13 passed, 4 failed only for the 4 remaining placeholder changes with "no deltas" (exit 1).
- Rechecked `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed; `cargo fmt --check`, `cargo check`, `cargo clippy -- -D warnings` passed and `cargo test` discovered zero tests.
- Static audit: 65 artifacts, 128 requirements, 272 scenarios; no missing artifacts or scenario coverage, no requirement body over 500 characters, no Cyrillic characters, and no broken local Markdown links.
- Statement implementation and M1 tests remain NOT RUN; no product code was added.

## Phase 4 review correction R2 (2026-12-25)

- Broadened the statement row lifecycle requirement to include missed expenses and date moves while preserving intentional add, edit, delete, duplicate, import-via-future-data-exchange, and undo actions.
- Added requirement `Closed-month warning for intentional row actions` and six scenarios: missed expense warns before saving; deleting a closed-month row warns; moving out checks the source month; moving into checks the destination month; cancelled batch writes nothing; confirmed batch applies only requested changes.
- Kept closure/recalculation non-mutating, batch confirmation naming all affected closed months, source/destination checks, observation preservation, and future `add-data-exchange` boundary. Updated `design.md`, `proposal.md`, `tasks.md` (`3.1`, new `3.5`, `4.5`, `5.1`), and `specs/statement/spec.md`.
- Per-change strict validation passed: `npm run openspec -- validate add-statement --type change --strict --no-interactive` ("Change 'add-statement' is valid"). Global validation reported 13 passed, 4 failed only for placeholders (exit 1).
- Static audit: 129 requirements, 292 scenarios, 0 overlong requirement bodies, no Cyrillic, no broken local Markdown links; traceability exact-name audit clean. All Statement tasks remain unchecked; no code or M1 tests exist.

## Phase 5 R5.1 reconciliation (2026-12-25)

- Reconciled the dense keyboard table with R5.1: immediate Income/Expense choices on blank type focus; category, subcategory, and comment matching starts at two trimmed characters; composition-safe, case-aware, deduplicated bounded candidates; suggestions hide at one character, Escape, or blur; large category trees use active option queries without a fixed tree cap.
- Added comment-history requirements using only the active profile's saved comments, excluding drafts, the current row's own comment, and other profiles, with local rebuildable matching and no network service.
- Preserved direct typing/paste, Shift+Tab, Enter, Ctrl/Shift range selection, Tab accepting only a visibly highlighted suggestion into the current cell without autofilling other cells, draft duplicate/delete behavior, and focus returning to the invoking cell; partial drafts never enter totals.
- Updated `proposal.md`, `design.md`, `tasks.md` (new `2.4`–`2.6`, expanded `5.2`), and `README.md`. Per-change strict validation passes; final global validation and counts are recorded in the Phase 5 verification entry. All tasks remain unchecked; no code or M1 tests exist.

## Phase 5 final verification (2026-12-26)

- Documentation-only reconciliation for this change is complete: all five required artifacts exist, R5.1 ownership and acceptance boundaries are recorded, and no M1 code, live provider call, native smoke, archive, or M1 implementation test was run.
- `npm run validate:specs` passed 17/17 (`Totals: 17 passed, 0 failed (17 items)`) across 85 required artifacts, 182 requirements, and 433 scenarios. Static audit found no missing artifacts or scenario coverage, no requirement body over 500 characters (maximum 497), no Cyrillic authored documentation, and no broken local Markdown links.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) passed; `cargo fmt --check`, `cargo check`, and `cargo clippy -- -D warnings` passed; `cargo test` discovered 0 tests, expected for the B0 shell. These are existing B0/tooling checks, not M1 implementation tests.
- Automated native B01–B04 smoke, real offline launch, resize/close, and Arch Linux/Ubuntu checks remain NOT RUN; the owner-reported manual Windows blank-window observation remains separate. All implementation tasks remain unchecked; human review is required before any Git action.

## M1a.1 policy reconciliation (2026-12-26)

- Appended requirement 'Six visible columns and row detail fields' and its two scenarios per DEC-023: visible Type, Date, Category, Subcategory, Amount, Comment columns; currency selected inside Amount; optional account in row details. Requirement/scenario remains planned; no statement implementation or product test was added.
- Global `npm run validate:specs` passed 18/18 after policy/spec reconciliation (90 required artifacts, 196 requirements, 460 scenarios); counts for earlier Phase 5 entries remain historical snapshots.
