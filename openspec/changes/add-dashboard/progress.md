# Progress: add-dashboard

- **Change ID**: `add-dashboard`
- **Phase**: `in progress`
- **Timestamp**: `2026-12-25T17:45:13+05:00`
- **Objective**: Author the M1d Dashboard delta specification covering fixed Home layout (Q15), separate personal/market sections, Home-only overrun warnings (A08), capital/reserve completeness, source/freshness labels, offline states (A21), R3/R4 consumer contracts, accessible alternatives, and future support placement without implementing product code or UI.

## Last verified result

Artifacts authored and strict-validated during Phase 4 documentation work; actual commands and outcomes are recorded below. No Dashboard code, provider calls, or M1 tests exist.

## Work completed

- Authored `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/dashboard/spec.md`; updated `README.md`.
- Covered fixed MVP Home block order, personal-first summary (capital, period change, current-month spending, planning status, reserve/capital completeness), actionable attention items, Planning-sourced overrun warnings only on Home, independent reserve/capital completeness, pending conversion no-final-surplus contract, aggregate rounding reconciliation, market metrics (key rate, USD/other currencies, metals, IMOEX, separate equity/crypto heatmaps) with source/effective/retrieval/delay/freshness labels, stale/partial/offline states, A21 personal usability, keyboard/text alternatives and non-color cues, no direct provider/data mutation, and a non-blocking future Support slot without support implementation.
- Defined ownership boundaries with Accounts, Statement, Currencies, Planning, Budget Summary, Market Data, Profiles, Storage, Personalization, and future Support; left OQ-004, OQ-009, OQ-010, OQ-011, heatmap metric definitions, theme details, and support placement details open where appropriate.

## Files changed in this step

- `openspec/changes/add-dashboard/README.md`
- `openspec/changes/add-dashboard/proposal.md`
- `openspec/changes/add-dashboard/design.md`
- `openspec/changes/add-dashboard/tasks.md`
- `openspec/changes/add-dashboard/specs/dashboard/spec.md`
- `openspec/changes/add-dashboard/progress.md` (this file)

## Exact commands and outcomes

- Recorded in the final verification update below.

## Task IDs touched

All tasks in `tasks.md` remain planned and unchecked; this phase only authored change artifacts.

## Skipped checks and reasons

- Dashboard implementation, UI, theme tokens, provider calls, and executed M1 tests are skipped because Phase 4 authorizes documentation only.
- A08/A21 coverage here is planned consumer behavior; R3/R4 consumer contracts rely on owner solving/rounding events and are not executed tests.
- A19 support reminders and support content remain unimplemented and owned by future `add-support`; A22 full five-theme coverage remains owned by future `add-personalization`, with only Dashboard accessibility contracts planned here.

## Open risks and next action

Owner projection consistency, pending/rounding reconciliation, stale/partial market labeling, offline completeness, support-slot isolation, accessible heatmap alternatives, and theme contrast across future themes need implementation verification. Next: external Phase 4 review packaging and human review; stop before any Git action.

## Verification update (2026-12-25, Phase 4)

- Per-change strict validation: `npm run openspec -- validate add-dashboard --type change --strict --no-interactive` — passed ("Change 'add-dashboard' is valid").
- Global `npm run validate:specs` — this change passed; overall 13 passed, 4 failed only for the 4 remaining placeholder changes with "no deltas" (exit 1).
- Rechecked `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed; `cargo fmt --check`, `cargo check`, `cargo clippy -- -D warnings` passed and `cargo test` discovered zero tests.
- Static audit: 65 artifacts, 128 requirements, 272 scenarios; no missing artifacts or scenario coverage, no requirement body over 500 characters, no Cyrillic characters, and no broken local Markdown links.
- No Dashboard code, live provider calls, native smoke, or M1 tests were run. Git state remains `main` at `853ed67` tracking `origin/main` (equal), with edits unstaged/untracked; no staging, commit, push, archive, or implementation occurred. External package verification is recorded in `REPORT.md`.

## Phase 4 review correction R3 (2026-12-25)

- Dashboard consumes Budget Summary-owned primary and secondary coverage results instead of recomputing coverage. Updated the personal-summary source and the four completeness cases: pending income alone preserves complete coverage; pending selected-month expenses keep known reserves visible while making primary coverage incomplete; pending historical expenses make only secondary coverage incomplete; unavailable reserves leave complete actual delta and eligible recommendations usable.
- Updated baseline scenario examples (`120,000 RUB` reserves, `80,000 RUB` income, `50,000 RUB` expenses, `30,000 RUB` delta), added pending-income and pending-historical-expense scenarios, and updated existing reserve/pending-selected-month scenarios. Updated `design.md`, `proposal.md`, `tasks.md` (`2.3`, new `2.6`), and `specs/dashboard/spec.md`.
- Per-change strict validation passed: `npm run openspec -- validate add-dashboard --type change --strict --no-interactive` ("Change 'add-dashboard' is valid"). Global validation reported 13 passed, 4 failed only for placeholders (exit 1).
- Static audit: 129 requirements, 292 scenarios, 0 overlong requirement bodies, no Cyrillic, no broken local Markdown links; traceability exact-name audit clean. All Dashboard tasks remain unchecked; no code or M1 tests exist.

## Phase 5 R5.1 reconciliation (2026-12-25)

- Reconciled the Home composition with the R5.1 reference: daily-observation capital period control and compact plot tooltip, income plus signed red expenses with plan/actual delta/coverage and no budget progress bar, and single-row attention cards for projected risk versus observed overrun with edge-aware control and focus behavior.
- Added verified equity map behavior: top four highest-weight eligible equities globally with no sector labels or per-sector quota, independent map toggles, turnover versus position-value weighting from owner inputs, missing-weight exclusion, and the expanded nine-family-plus-Other sector map with filtering. Market Data and Holdings own the classification and weighting inputs.
- Replaced the former future-support placeholder boundary with the R5.1 support/share row: one square share action beside the Support banner, equal to rendered banner height, sharing still available when support is hidden, no nested action, and Dashboard-owned local share preview with owner values, gaps, optional cumulative-delta chart, allowlisted snapshot handoff to Data Exchange, export gating, privacy disclosure, and session cleanup.
- Rewrote `proposal.md`, `design.md`, `tasks.md`, `specs/dashboard/spec.md`, and `README.md`. Per-change strict validation passes; final global counts and validation are recorded below. A19 remains owned by `add-support`, A22 theme support by `add-personalization`, and PNG encoding/save by `add-data-exchange`. All tasks remain unchecked; no code, UI, or M1 tests exist.

## Phase 5 final verification (2026-12-26)

- Documentation-only reconciliation for this change is complete: all five required artifacts exist, R5.1 ownership and acceptance boundaries are recorded, and no M1 code, live provider call, native smoke, archive, or M1 implementation test was run.
- `npm run validate:specs` passed 17/17 (`Totals: 17 passed, 0 failed (17 items)`) across 85 required artifacts, 182 requirements, and 433 scenarios. Static audit found no missing artifacts or scenario coverage, no requirement body over 500 characters (maximum 497), no Cyrillic authored documentation, and no broken local Markdown links.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) passed; `cargo fmt --check`, `cargo check`, and `cargo clippy -- -D warnings` passed; `cargo test` discovered 0 tests, expected for the B0 shell. These are existing B0/tooling checks, not M1 implementation tests.
- Automated native B01–B04 smoke, real offline launch, resize/close, and Arch Linux/Ubuntu checks remain NOT RUN; the owner-reported manual Windows blank-window observation remains separate. All implementation tasks remain unchecked; human review is required before any Git action.
