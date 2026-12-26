# Progress: add-holdings

- **Change ID**: `add-holdings`
- **Phase**: `in progress`
- **Timestamp**: `2026-12-25T11:41:36+05:00`
- **Objective**: Author the M1d holdings delta specification covering Q06, Q07, A11 and A21, dated quantities, unit normalization, custom assets/manual prices, market-data boundaries, and incomplete valuation handling without implementing product code.

## Last verified result

Artifacts authored during Phase 3 documentation work; strict validation passed as recorded in the verification update below. No holdings code or M1 tests exist.

## Work completed

- Authored `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/holdings/spec.md`.
- Covered brokerage/crypto position boundaries, supported and custom assets, stable identity/network, dated quantities, fractional/zero quantities, lot normalization, bond guardrails, manual/provider price provenance, staleness/incomplete flags, and exclusion of valuation changes from income.
- Defined ownership with Accounts, Currencies, Market data, Statement, storage, and Dashboard, leaving OQ-009, OQ-010, OQ-011, and OQ-004 open.

## Files changed in this step

- `openspec/changes/add-holdings/proposal.md`
- `openspec/changes/add-holdings/design.md`
- `openspec/changes/add-holdings/tasks.md`
- `openspec/changes/add-holdings/specs/holdings/spec.md`
- `openspec/changes/add-holdings/progress.md` (this file)

## Exact commands and outcomes

- Verified in the final verification update below.

## Task IDs touched

All tasks in `tasks.md` remain planned and unchecked; this phase only authored change artifacts.

## Skipped checks and reasons

- Holdings implementation and executed M1 tests are skipped because Phase 3 authorizes documentation only.
- Q06/Q07, A11/A21, and unit-normalization scenarios are planned acceptance behavior, not executed tests until M1d implementation exists.

## Open risks and next action

Bond convention and crypto roster decisions remain open; provider legal terms affect optional quotes. Quantity/price normalization and incomplete propagation must be verified before implementation. Next: reconcile project docs, traceability, and memory; rerun validation after documentation changes; stop for human review before any Git action.

## Phase 3 verification update (historical)

- `npm run openspec -- validate add-holdings --type change --strict --no-interactive` — passed ("Change 'add-holdings' is valid").
- At that Phase 3 point, `npm run validate:specs` passed all 9 then-populated changes and failed only for the 8 then-placeholder changes with "Change must have at least one delta. No deltas found." This result is superseded by the Phase 4 update below.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed.
- Requirement body lengths were checked under 500 characters; no over-limit body was reported. No application source changed; all planned implementation tasks remain unchecked.

## Git state (Phase 4)

Branch `main` at `853ed67` tracking `origin/main` (equal). Phase 4 edits are unstaged/untracked; nothing staged, committed, pushed, archived, or implemented. Stop for human review before any Git action.

## Phase 4 review corrections and verification (2026-12-25)

- Applied R2 corrections in `design.md`, `proposal.md`, `tasks.md`, and `specs/holdings/spec.md`: valuation completeness now evaluates in order so unknown quantity before first observation stays unknown, known zero quantity contributes exactly zero without a quote or FX rate, and only positive quantity requires valid dated price and complete currency conversion; stale/missing/unsupported positive valuations are marked incomplete without synthetic values and do not make unrelated accounts, positions, or budgeting features unusable.
- Added exact scenarios for known zero quantity, reopening from zero through a no-quote day, stale positive prices, and incomplete-position isolation.
- Per-change strict validation: `npm run openspec -- validate add-holdings --type change --strict --no-interactive` — passed ("Change 'add-holdings' is valid").
- Global `npm run validate:specs` — this change passed; overall 13 passed, 4 failed only for the 4 remaining placeholder changes with "no deltas" (exit 1).
- Rechecked `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed; `cargo fmt --check`, `cargo check`, `cargo clippy -- -D warnings` passed and `cargo test` discovered zero tests.
- Static audit: 65 artifacts, 128 requirements, 272 scenarios; no missing artifacts or scenario coverage, no requirement body over 500 characters, no Cyrillic characters, and no broken local Markdown links.
- Holdings implementation and M1 tests remain NOT RUN; no product code was added.

## Phase 5 R5.1 reconciliation (2026-12-25)

- Added the R5.1 equity position-value weighting input requirement: aggregate the active profile's verified positions for the same eligible equity instrument across accounts at the selected valuation date using complete Currencies conversion, attach completeness, and exclude or flag incomplete/stale/unconvertible positions rather than representing them as zero while complete equities remain available.
- Kept the input local: no quantities, account IDs, or values are transmitted to providers. Market Data owns verified classification, eligibility, returns, turnover, provenance, final weighting, and top-four selection; Dashboard presents the map; Holdings owns only position facts and this local input.
- Updated `proposal.md`, `design.md`, `tasks.md` (new `4.6`–`4.7`, revised `5.1`), `specs/holdings/spec.md`, and `README.md`. Per-change strict validation passes; final global validation and counts are recorded in the Phase 5 verification entry. All tasks remain unchecked; no code or M1 tests exist.

## Phase 5 final verification (2026-12-26)

- Documentation-only reconciliation for this change is complete: all five required artifacts exist, R5.1 ownership and acceptance boundaries are recorded, and no M1 code, live provider call, native smoke, archive, or M1 implementation test was run.
- `npm run validate:specs` passed 17/17 (`Totals: 17 passed, 0 failed (17 items)`) across 85 required artifacts, 182 requirements, and 433 scenarios. Static audit found no missing artifacts or scenario coverage, no requirement body over 500 characters (maximum 497), no Cyrillic authored documentation, and no broken local Markdown links.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) passed; `cargo fmt --check`, `cargo check`, and `cargo clippy -- -D warnings` passed; `cargo test` discovered 0 tests, expected for the B0 shell. These are existing B0/tooling checks, not M1 implementation tests.
- Automated native B01–B04 smoke, real offline launch, resize/close, and Arch Linux/Ubuntu checks remain NOT RUN; the owner-reported manual Windows blank-window observation remains separate. All implementation tasks remain unchecked; human review is required before any Git action.
