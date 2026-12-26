# Progress: add-accounts

- **Change ID**: `add-accounts`
- **Phase**: `in progress`
- **Timestamp**: `2026-12-25T11:41:36+05:00`
- **Objective**: Author the M1b/M1d accounts delta specification covering Q08, A01-A03, A11, A13, A21, dated observations, valuations, charts, and credit rules without implementing product code.

## Last verified result

Artifacts authored during Phase 3 documentation work; strict validation passed as recorded in the verification update below. No account code or M1 tests exist.

## Work completed

- Authored `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/accounts/spec.md`.
- Covered five account types, one native currency, one observation per account/day, same-day replacement, on-or-before lookup, unknown before first observation, backdated recomputation, credit-only negative balances, actual debt once, excluded limits, holding-account boundary, dated currency valuation, charts, and percentage baselines.
- Defined shared ownership with Holdings, Currencies, Statement, storage, and future Planning/Summary/Dashboard consumers.

## Files changed in this step

- `openspec/changes/add-accounts/proposal.md`
- `openspec/changes/add-accounts/design.md`
- `openspec/changes/add-accounts/tasks.md`
- `openspec/changes/add-accounts/specs/accounts/spec.md`
- `openspec/changes/add-accounts/progress.md` (this file)

## Exact commands and outcomes

- Verified in the final verification update below.

## Task IDs touched

All tasks in `tasks.md` remain planned and unchecked; this phase only authored change artifacts.

## Skipped checks and reasons

- Account implementation and executed M1 tests are skipped because Phase 3 authorizes documentation only.
- Q08, A01-A03, A11, A13, and A21 scenarios are planned acceptance behavior, not executed tests until implementation exists.

## Open risks and next action

Valuation date and observation lookup must stay separate from statement posting; incomplete holdings and FX inputs must not become zero. Next: reconcile project docs, traceability, and memory; rerun validation after documentation changes; stop for human review before any Git action.

## Phase 3 verification update (historical)

- `npm run openspec -- validate add-accounts --type change --strict --no-interactive` — passed ("Change 'add-accounts' is valid").
- At that Phase 3 point, `npm run validate:specs` passed all 9 then-populated changes and failed only for the 8 then-placeholder changes with "Change must have at least one delta. No deltas found." This result is superseded by the Phase 4 update below.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed.
- Requirement body lengths were checked under 500 characters; no over-limit body was reported. No application source changed; all planned implementation tasks remain unchecked.

## Git state (Phase 4)

Branch `main` at `853ed67` tracking `origin/main` (equal). Phase 4 edits are unstaged/untracked; nothing staged, committed, pushed, archived, or implemented. Stop for human review before any Git action.

## Phase 4 review corrections and verification (2026-12-25)

- Applied R2/R3 corrections in `design.md`, `proposal.md`, `tasks.md`, and `specs/accounts/spec.md`: shared valuation completeness order now keeps unknown quantity unknown, makes known zero quantity contribute exactly zero without a quote or FX rate, and requires valid price and conversion only for positive quantity; closed positions alone do not make capital incomplete; incomplete holding valuations remain visible without synthetic values and do not make unrelated accounts or other features unusable.
- Added exact dated holding valuation scenarios for known-zero positions, closed accounts without quotes, reopening from zero with no quote, and isolation of complete accounts from an incomplete position.
- Per-change strict validation: `npm run openspec -- validate add-accounts --type change --strict --no-interactive` — passed ("Change 'add-accounts' is valid").
- Global `npm run validate:specs` — this change passed; overall 13 passed, 4 failed only for the 4 remaining placeholder changes with "no deltas" (exit 1).
- Rechecked `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed; `cargo fmt --check`, `cargo check`, `cargo clippy -- -D warnings` passed and `cargo test` discovered zero tests.
- Static audit: 65 artifacts, 128 requirements, 272 scenarios; no missing artifacts or scenario coverage, no requirement body over 500 characters, no Cyrillic characters, and no broken local Markdown links.
- Account implementation and M1 tests remain NOT RUN; no product code was added.

## Phase 5 R5.1 reconciliation (2026-12-25)

- Added the R5.1 account list/editor and chart-control requirement: each row shows type icon, signed change, share, and editable display color and opens that account's editor; add-account sits below the account list and charts below accounts; line and candlestick controls expose accessible localized labels and glyphs with selected state beyond color and never change account facts. Display color remains presentation-only and cannot be the sole identity or sign cue.
- Clarified ownership with Personalization (locale/themes/accessibility/shell), Holdings (equity position-value weighting inputs), Statement (account independence/new-account destination handling), and later consumers; observation, valuation, credit, and period-change rules are unchanged.
- Updated `proposal.md`, `design.md`, `tasks.md` (revised `1.1`, `5.1`; new `4.5`–`4.6`), `specs/accounts/spec.md`, and `README.md`. Per-change strict validation passes; final global validation and counts are recorded in the Phase 5 verification entry. All tasks remain unchecked; no code or M1 tests exist.

## Phase 5 final verification (2026-12-26)

- Documentation-only reconciliation for this change is complete: all five required artifacts exist, R5.1 ownership and acceptance boundaries are recorded, and no M1 code, live provider call, native smoke, archive, or M1 implementation test was run.
- `npm run validate:specs` passed 17/17 (`Totals: 17 passed, 0 failed (17 items)`) across 85 required artifacts, 182 requirements, and 433 scenarios. Static audit found no missing artifacts or scenario coverage, no requirement body over 500 characters (maximum 497), no Cyrillic authored documentation, and no broken local Markdown links.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) passed; `cargo fmt --check`, `cargo check`, and `cargo clippy -- -D warnings` passed; `cargo test` discovered 0 tests, expected for the B0 shell. These are existing B0/tooling checks, not M1 implementation tests.
- Automated native B01–B04 smoke, real offline launch, resize/close, and Arch Linux/Ubuntu checks remain NOT RUN; the owner-reported manual Windows blank-window observation remains separate. All implementation tasks remain unchecked; human review is required before any Git action.
