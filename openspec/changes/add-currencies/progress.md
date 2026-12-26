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

## Phase 3 verification update (historical)

- `npm run openspec -- validate add-currencies --type change --strict --no-interactive` — passed ("Change 'add-currencies' is valid").
- At that Phase 3 point, `npm run validate:specs` passed all 9 then-populated changes and failed only for the 8 then-placeholder changes with "Change must have at least one delta. No deltas found." This result is superseded by the Phase 4 update below.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed.
- Requirement body lengths were checked under 500 characters; no over-limit body was reported. No application source changed; all planned implementation tasks remain unchecked.

## Git state (Phase 4)

Branch `main` at `853ed67` tracking `origin/main` (equal). Phase 4 edits are unstaged/untracked; nothing staged, committed, pushed, archived, or implemented. Stop for human review before any Git action.

## Phase 4 review corrections and verification (2026-12-25)

- Applied R3/R4 corrections in `design.md`, `proposal.md`, `tasks.md`, and `specs/currencies/spec.md`: invalid supplied rate input is rejected before save while a valid saved entry without a usable rate may stay visibly pending/incomplete and excluded from complete totals; explicit resolution with a valid rate updates stored conversion facts once and refreshes affected consumer projections once without duplicate rows or account mutations; aggregates round once from exact unrounded facts at the final target boundary and all consumers agree while explaining any one-minor-unit row-sum difference.
- Labeled `currency-policy-v1` consistently as a versioned engineering default, not an owner decision, and documented deterministic largest-fractional-remainder allocation with stable account-ID tie-breaking for positive distributable surplus.
- Per-change strict validation: `npm run openspec -- validate add-currencies --type change --strict --no-interactive` — passed ("Change 'add-currencies' is valid").
- Global `npm run validate:specs` — this change passed; overall 13 passed, 4 failed only for the 4 remaining placeholder changes with "no deltas" (exit 1).
- Rechecked `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed; `cargo fmt --check`, `cargo check`, `cargo clippy -- -D warnings` passed and `cargo test` discovered zero tests.
- Static audit: 65 artifacts, 128 requirements, 272 scenarios; no missing artifacts or scenario coverage, no requirement body over 500 characters, no Cyrillic characters, and no broken local Markdown links.
- Currency implementation and M1 tests remain NOT RUN; no product code was added.

## Phase 5 R5.1 reconciliation (2026-12-25)

- Documented the synchronized R5.1 display-currency controls: the shell header and Settings read/write the single profile-scoped display-currency preference; changing either immediately updates the other and all displayed/new-entry contexts, with no duplicate selection, no change to base currency, native currencies, or stored facts, and only the destination value after profile switch.
- Clarified ownership with Personalization (renders shared controls), Profiles (owns preference and session isolation), Market Data (optional provider transport), and Dashboard/Summary consumers; conversion, precision, pending, and rounding rules are unchanged. The currencies delta spec was not modified in this pass.
- Updated `proposal.md`, `design.md`, `tasks.md` (new `1.4`), and `README.md`. Per-change strict validation passes; final global validation and counts are recorded in the Phase 5 verification entry. All tasks remain unchecked; no code or M1 tests exist.

## Phase 5 final verification (2026-12-26)

- Documentation-only reconciliation for this change is complete: all five required artifacts exist, R5.1 ownership and acceptance boundaries are recorded, and no M1 code, live provider call, native smoke, archive, or M1 implementation test was run.
- `npm run validate:specs` passed 17/17 (`Totals: 17 passed, 0 failed (17 items)`) across 85 required artifacts, 182 requirements, and 433 scenarios. Static audit found no missing artifacts or scenario coverage, no requirement body over 500 characters (maximum 497), no Cyrillic authored documentation, and no broken local Markdown links.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) passed; `cargo fmt --check`, `cargo check`, and `cargo clippy -- -D warnings` passed; `cargo test` discovered 0 tests, expected for the B0 shell. These are existing B0/tooling checks, not M1 implementation tests.
- Automated native B01–B04 smoke, real offline launch, resize/close, and Arch Linux/Ubuntu checks remain NOT RUN; the owner-reported manual Windows blank-window observation remains separate. All implementation tasks remain unchecked; human review is required before any Git action.
