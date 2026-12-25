# Progress: add-currencies

- **Change ID**: `add-currencies`
- **Phase**: `in progress`
- **Timestamp**: `2026-12-25T11:41:36+05:00`
- **Objective**: Author the M1b currencies delta specification covering DEC-004, A11, A12, dated rates, manual/cached/offline conversion, cross-capability rules, and exact precision/rounding without implementing product code.

## Last verified result

Artifacts authored during Phase 3 documentation work; strict validation passed as recorded in the verification update below. No currency code or M1 tests exist.

## Work completed

- Authored `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/currencies/spec.md`.
- Covered all ten supported fiat currencies, immutable base currency, reversible display selection, native currencies, official/manual/cached rate facts, nominal/direction normalization, `A * S / T`, offline fallback, pending/incomplete states, cross-currency Statement/Accounts/Holdings/Planning rules, and exact-decimal precision/rounding policy.
- Defined ownership with Profiles, Statement, Accounts, Holdings, Planning, Market data, storage, and profile isolation; left OQ-009 and OQ-004 open and labeled precision policy as versioned engineering default.

## Files changed in this step

- `openspec/changes/add-currencies/proposal.md`
- `openspec/changes/add-currencies/design.md`
- `openspec/changes/add-currencies/tasks.md`
- `openspec/changes/add-currencies/specs/currencies/spec.md`
- `openspec/changes/add-currencies/progress.md` (this file)

## Exact commands and outcomes

- Verified in the final verification update below.

## Task IDs touched

All tasks in `tasks.md` remain planned and unchecked; this phase only authored change artifacts.

## Skipped checks and reasons

- Currency implementation and executed M1 tests are skipped because Phase 3 authorizes documentation only.
- A11/A12 and precision scenarios are planned acceptance behavior, not executed tests until M1b implementation exists.

## Open risks and next action

Precision/rounding, frozen facts, cached-rate age, and cross-capability conversions need implementation verification; provider legal review remains open. Next: reconcile project docs, traceability, and memory; rerun validation after documentation changes; stop for human review before any Git action.

## Final verification update (2026-12-25, Phase 3)

- `npm run openspec -- validate add-currencies --type change --strict --no-interactive` — passed ("Change 'add-currencies' is valid").
- `npm run validate:specs` — all 9 populated changes passed; the overall command failed only for the 8 untouched placeholder changes with "Change must have at least one delta. No deltas found."
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed.
- Requirement body lengths were checked under 500 characters; no over-limit body was reported. No application source changed; all planned implementation tasks remain unchecked.

## Git and review state

Branch `main`, base commit `ce53043`. Phase 3 edits are unstaged; nothing staged, committed, pushed, archived, or implemented. Stop for human review before any Git action.
