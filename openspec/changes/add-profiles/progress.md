# Progress: add-profiles

- **Change ID**: `add-profiles`
- **Phase**: `in progress`
- **Timestamp**: `2026-12-25T10:03:38+05:00`
- **Objective**: Author the M1a profile-lifecycle delta specification covering Q12, A15, A18, manual close/exit, session isolation, and profile switching without implementing product code.

## Last verified result

`npm run validate:specs` reported `✓ change/add-profiles` and passed strict validation for this change on 2026-12-25. No profile code or tests exist; M1 implementation is prohibited at B0.

## Work completed

- Authored `proposal.md`, `design.md`, `tasks.md`, and `specs/profiles/spec.md`.
- Covered owner decision Q12, acceptance examples A15 and A18, explicit manual exit/reopen, opening and closing profiles, no automatic logout on idle or OS lock, stays-open behavior, and switch isolation.
- Defined session ownership boundaries and password-entry requirements by reference to `add-profile-storage`, without duplicating storage algorithms.
- Kept every implementation task unchecked and treated all scenarios as planned, not executed tests.

## Files changed in this step

- `openspec/changes/add-profiles/proposal.md`
- `openspec/changes/add-profiles/design.md`
- `openspec/changes/add-profiles/tasks.md`
- `openspec/changes/add-profiles/specs/profiles/spec.md`
- `openspec/changes/add-profiles/progress.md` (this file)

## Exact commands and outcomes

- At the Phase 2 authoring point, `npm run validate:specs` — passed for `add-profiles`; overall command failed only for the then-13 untouched placeholder changes. Current Phase 4 results are recorded below.
- Spec authoring did not run application tests because no application code changed.

## Task IDs touched

All tasks in `tasks.md` remain planned and unchecked; this pass only authored the change artifacts.

## Skipped checks and reasons

- Manual exit/reopen and isolated session scenarios: planned acceptance behavior, not executed; they require implementation first.
- Cross-change A15 storage behavior remains partial until `add-profile-storage` and `add-backups` implementation/tests exist.
- Host-specific native checks belong to `bootstrap-desktop-shell` and remain pending.

## Open risks and next action

The profile lifecycle has cross-change dependencies on verified storage replacement, backups, and personalization settings ownership; these are documented as partial until each owner has implementation evidence. Next: reconcile project traceability, roadmap, and memory documentation, then run global validation and all available checks before human review.

## Git and review state

Branch `main`, Phase 2 authoring base commit `5e0b165`. All edits were unstaged/untracked; nothing staged, committed, pushed, archived, or implemented. Stop for human review before any Git action. Phase 4 state: `main` at `853ed67` tracking `origin/main`; Phase 4 edits are unstaged/untracked (see `openspec/memory/index.md`). The Phase 2 documentation was examined by an independent AI review of a Phase 2 ZIP snapshot, not by a documented human review or a review bound to commit `ce53043`; no human sign-off or Git approval is evidenced.

## Phase 3 verification update (historical)

- Ran per-change strict validation: `npm run openspec -- validate add-profiles --type change --strict --no-interactive` — passed ("Change 'add-profiles' is valid").
- At that verification point, global `npm run validate:specs` passed this change but overall reported 4 passed and 13 failed only for then-placeholder changes with "no deltas"; superseded by the Phase 4 result below.
- Rechecked `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` — all passed.
- Native GUI/offline checks and all M1 implementation tests remain NOT RUN; no product code was added.

## Phase 4 review corrections and verification (2026-12-25)

- Corrected review attribution so independent AI review of a Phase 2 ZIP snapshot is not described as human review or commit-bound approval; updated current Git state to `main` at `853ed67` tracking `origin/main` (equal).
- Per-change strict validation: `npm run openspec -- validate add-profiles --type change --strict --no-interactive` — passed ("Change 'add-profiles' is valid").
- Global `npm run validate:specs` — this change passed; overall 13 passed, 4 failed only for the 4 remaining placeholder changes with "no deltas" (exit 1).
- Rechecked `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed; `cargo fmt --check`, `cargo check`, `cargo clippy -- -D warnings` passed and `cargo test` discovered zero tests.
- Static audit: 65 artifacts, 128 requirements, 272 scenarios; no missing artifacts or scenario coverage, no requirement body over 500 characters, no Cyrillic characters, and no broken local Markdown links.
- Phase 4 edits are unstaged/untracked; nothing staged, committed, pushed, archived, or implemented. Native checks and all M1 tests remain NOT RUN.

## Phase 5 R5.1 reconciliation (2026-12-25)

- Expanded profile switch isolation to close and clear previous-profile open share previews, suggestion overlays, menus, dialogs, and other transient surfaces in addition to UI state, decrypted view data, conversations, and decrypted material.
- Expanded profile-scoped preferences to cover theme, locale, sidebar state, display currency, map visibility and weighting, support reminders, AI permissions/endpoint preferences, category configuration, planning settings, backup preferences, and other personalization choices; destination profiles show only their own preferences after switch.
- Updated `proposal.md`, `design.md`, `tasks.md` (revised `3.2`–`3.3`; new `3.5`), `specs/profiles/spec.md`, and `README.md`. Per-change strict validation passes; final global validation and counts are recorded in the Phase 5 verification entry. All tasks remain unchecked; no code or M1 tests exist.

## Phase 5 final verification (2026-12-26)

- Documentation-only reconciliation for this change is complete: all five required artifacts exist, R5.1 ownership and acceptance boundaries are recorded, and no M1 code, live provider call, native smoke, archive, or M1 implementation test was run.
- `npm run validate:specs` passed 17/17 (`Totals: 17 passed, 0 failed (17 items)`) across 85 required artifacts, 182 requirements, and 433 scenarios. Static audit found no missing artifacts or scenario coverage, no requirement body over 500 characters (maximum 497), no Cyrillic authored documentation, and no broken local Markdown links.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) passed; `cargo fmt --check`, `cargo check`, and `cargo clippy -- -D warnings` passed; `cargo test` discovered 0 tests, expected for the B0 shell. These are existing B0/tooling checks, not M1 implementation tests.
- Automated native B01–B04 smoke, real offline launch, resize/close, and Arch Linux/Ubuntu checks remain NOT RUN; the owner-reported manual Windows blank-window observation remains separate. All implementation tasks remain unchecked; human review is required before any Git action.

## M1a.1 policy reconciliation (2026-12-26)

- Appended requirement 'External portable profile paths' and its two scenarios per DEC-023: opening a profile from an explicit user-selected external path and rejecting unsafe replacement or cross-profile path confusion. Remains planned; only pure path helpers exist in M1a.1 foundation, with no profile storage implementation or product test.
- Global `npm run validate:specs` passed 18/18 after policy/spec reconciliation (90 required artifacts, 196 requirements, 460 scenarios); counts for earlier Phase 5 entries remain historical snapshots.
