# Progress: add-planning

- **Change ID**: `add-planning`
- **Phase**: `in progress`
- **Timestamp**: `2026-12-25T17:45:13+05:00`
- **Objective**: Author the M1c Planning delta specification covering Q01, Q10, A07-A09, year-month identity, independent snapshots, missing-versus-zero limits, dated plans, automatic closure, warned corrections, and Home-only overrun signaling without implementing product code.

## Last verified result

Artifacts authored and strict-validated during Phase 4 documentation work; actual commands and outcomes are recorded below. No Planning code or M1 tests exist.

## Work completed

- Authored `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/planning/spec.md`; updated `README.md`.
- Covered `YYYY-MM` year-month identity, blank/previous-plan/previous-actuals snapshots, optional child breakdown without double counting, missing versus intentional zero limits, editing over-allocation callouts, no unused-limit carryover, selected-currency targets, frozen base equivalents, transaction-date actual comparison, pending conversion consumer contract, aggregate rounding reconciliation, automatic month closure across years/reopen, warned closed-month corrections, plan-versus-actual reporting, and Home-only overrun status.
- Defined ownership boundaries with Categories, Statement, Currencies, Accounts, Budget Summary, Dashboard, Profile Storage, Profiles, and future Support; left OQ-004, OQ-009, plan removal, and formatting details open as appropriate.

## Files changed in this step

- `openspec/changes/add-planning/README.md`
- `openspec/changes/add-planning/proposal.md`
- `openspec/changes/add-planning/design.md`
- `openspec/changes/add-planning/tasks.md`
- `openspec/changes/add-planning/specs/planning/spec.md`
- `openspec/changes/add-planning/progress.md` (this file)

## Exact commands and outcomes

- Recorded in the final verification update below.

## Task IDs touched

All tasks in `tasks.md` remain planned and unchecked; this phase only authored change artifacts.

## Skipped checks and reasons

- Planning implementation and executed M1 tests are skipped because Phase 4 authorizes documentation only.
- Q01, Q10, A07-A09, pending-conversion, and aggregate-rounding scenarios are planned acceptance behavior, not executed tests until implementation exists.
- Future Support banner behavior (A19) is not implemented here; it belongs to the remaining `add-support` placeholder change.

## Open risks and next action

Closure time-zone behavior (OQ-004), plan removal/retention, pending-conversion transitions, aggregate reconciliation, and no-double-count views need implementation verification. Next: external Phase 4 review packaging and human review; stop before any Git action.

## Verification update (2026-12-25, Phase 4)

- Per-change strict validation: `npm run openspec -- validate add-planning --type change --strict --no-interactive` — passed ("Change 'add-planning' is valid").
- Global `npm run validate:specs` — this change passed; overall 13 passed, 4 failed only for the 4 remaining placeholder changes with "no deltas" (exit 1).
- Rechecked `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed; `cargo fmt --check`, `cargo check`, `cargo clippy -- -D warnings` passed and `cargo test` discovered zero tests.
- Static audit: 65 artifacts, 128 requirements, 272 scenarios; no missing artifacts or scenario coverage, no requirement body over 500 characters, no Cyrillic characters, and no broken local Markdown links.
- No Planning code, live provider calls, native smoke, or M1 tests were run. Git state remains `main` at `853ed67` tracking `origin/main` (equal), with edits unstaged/untracked; no staging, commit, push, archive, or implementation occurred. External package verification is recorded in `REPORT.md`.

## Phase 4 review corrections R1/R2 (2026-12-25)

- R1: Added explicit A07 creation-mode coverage in `specs/planning/spec.md`: blank February leaves Food missing, copied plan carries the `10,000 RUB` target, copied actuals carry the `8,000 RUB` spending target without adding the unused `2,000 RUB`, and a later January correction leaves a copied February target unchanged. Updated the no-unused-limit-carries-over requirement and scenarios accordingly.
- R2: Separated automatic closure/recalculation neutrality from intentional closed-month row actions. Automatic closure and recalculation never mutate Statement rows or account observations; intentional add/edit/delete/duplicate/date-move/import/undo actions warn, date moves check source and destination months, batches use one confirmation naming all affected closed months, cancel changes nothing, and confirm applies only requested changes, recalculates results, and preserves observations and copied plans. Added missed-expense, deletion, move-out, move-in, cancelled/confirmed batch, and closure-no-transactions scenarios.
- Updated `design.md`, `proposal.md`, `tasks.md` (`1.4`, `2.6`, `4.2`–`4.4`), `specs/planning/spec.md`, traceability, project documents, and memory (DEC-009, DEC-002, LES-013).
- Per-change strict validation passed after the edits: `npm run openspec -- validate add-planning --type change --strict --no-interactive` ("Change 'add-planning' is valid"). Global `npm run validate:specs` passed this change and reported 13 passed, 4 failed only for placeholders with "no deltas" (exit 1).
- Static audit after reconciliation: 65 artifacts, 129 requirements, 292 scenarios, 0 overlong requirement bodies, no Cyrillic, no broken local Markdown links; traceability exact-name audit reported no `NOT_EXACT`. All Planning tasks remain unchecked; no code or M1 tests exist.

## Phase 5 R5.1 reconciliation (2026-12-25)

- Added parent Auto-follow by default from present child targets, explicit parent override persisting through child edits and copies, and restore-Auto behavior; missing children remain missing and an override below the child sum still calls out over-allocation without changing values.
- Added single-scroll Planning presentation: income/expense tables with expandable subcategories and unobtrusive inputs, totals below, no separate plan-minus-actual column with hover/focus differences, and four independent plan/actual by income/expense drillable pies returning with Back without fabricated slices.
- Added half-width allocation editor layout with grouped percentage and matching recommended amount, wrapping long account labels without overlap, and a cooperating adjacent Support slot with no placeholder when unavailable. Support owns eligibility/content/height and no network request happens during render; Budget Summary still owns recommendation arithmetic; Dashboard owns the share square.
- Updated subtle inline Planning color semantics: expense warning/over-limit, neutral accent, and above-plan income success with non-color cues and no Planning alert banner. Home-only overrun banners remain unchanged.
- Updated `proposal.md`, `design.md`, `tasks.md` (new `2.7`, `4.7`, `5.4`–`5.7`, revised `6.1`/`6.3`), and `README.md`. Per-change strict validation passes; final global validation and counts are recorded in the Phase 5 verification entry. All tasks remain unchecked; no code or M1 tests exist.

## Phase 5 final verification (2026-12-26)

- Documentation-only reconciliation for this change is complete: all five required artifacts exist, R5.1 ownership and acceptance boundaries are recorded, and no M1 code, live provider call, native smoke, archive, or M1 implementation test was run.
- `npm run validate:specs` passed 17/17 (`Totals: 17 passed, 0 failed (17 items)`) across 85 required artifacts, 182 requirements, and 433 scenarios. Static audit found no missing artifacts or scenario coverage, no requirement body over 500 characters (maximum 497), no Cyrillic authored documentation, and no broken local Markdown links.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) passed; `cargo fmt --check`, `cargo check`, and `cargo clippy -- -D warnings` passed; `cargo test` discovered 0 tests, expected for the B0 shell. These are existing B0/tooling checks, not M1 implementation tests.
- Automated native B01–B04 smoke, real offline launch, resize/close, and Arch Linux/Ubuntu checks remain NOT RUN; the owner-reported manual Windows blank-window observation remains separate. All implementation tasks remain unchecked; human review is required before any Git action.

## M1a.1 policy reconciliation (2026-12-26)

- Appended requirement 'Local month closure and rollback protection' and its two scenarios per DEC-023: OS local-time month boundaries, preserved calendar year-month keys across timezone changes, and clock rollback detection preventing accidental reopening of closed months. Remains planned; no planning implementation or product test was added.
- Global `npm run validate:specs` passed 18/18 after policy/spec reconciliation (90 required artifacts, 196 requirements, 460 scenarios); counts for earlier Phase 5 entries remain historical snapshots.
