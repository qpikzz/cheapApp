# CheapApp memory index

Memory is evidence and context, never authorization to send data, commit, or push. Read `AGENTS.md`, `openspec/RULES.md`, and this file at the start of every session.

## Current handoff

- **State**: B0 bootstrap shell code and tooling implemented; frontend/unit/compile checks pass on the available Windows host. **Phase 1 project foundation documentation is complete**: `README.md`, `CHANGELOG.md`, all 7 `openspec/project/` documents, and reconciled memory exist. The 17 OpenSpec change specifications (`bootstrap-desktop-shell` and 16 `add-*` changes) are **not complete**; their directories contain only `.openspec.yaml` and placeholder `README.md` files. Later remediation phases 2–6 are not started. Native launch/resize/close and built-binary smoke were not run or recorded in Phase 1.
- **Change in review**: `bootstrap-desktop-shell` is the active B0 change, but its `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/desktop-shell/spec.md` do not exist yet (pending later phases).
- **Latest verified state (Phase 1, 2026-12-25)**: `npm run typecheck` passed; `npm test` passed (1 file, 6 tests); `npm run build` passed; `npm run lint` passed after the `tests/native-smoke.mjs` Node globals fix; `cargo fmt --check`, `cargo check`, and `cargo clippy -- -D warnings` passed. `npm run validate:specs` fails for all 17 changes with "Change must have at least one delta. No deltas found." because change specs are placeholders; this is an open requirement, not passing validation.
- **Native verification**: not run or recorded in Phase 1; B01–B04 native launch/resize/close and built-binary smoke remain pending for every target. Linux (Arch/Ubuntu) hosts are unavailable (GAP-001, GAP-005).
- **Git state**: Repository initialized on `main` with no commits. All work is unstaged; nothing committed or pushed; Git index untouched.
- **Next action**: Human review of Phase 1 deliverables. Later phases require explicit authorization to populate the 17 change specification sets and fix placeholder validation; M1 implementation requires separate product authorization and must not start before B0 is archived.

## Documents by domain

| Domain | Documents |
|---|---|
| Product intent and boundaries | [product.md](../project/product.md), [traceability.md](../project/traceability.md) |
| Technical baseline and stack | [tech-stack.md](../project/tech-stack.md), [architecture.md](../project/architecture.md) |
| Security and privacy | [security.md](../project/security.md) |
| Visual and interaction system | [design-system.md](../project/design-system.md) |
| Delivery sequencing | [roadmap.md](../project/roadmap.md) |
| Standing agent rules | [RULES.md](../RULES.md), [config.yaml](../config.yaml) |
| Durable memory | [decisions.md](decisions.md), [lessons.md](lessons.md), [known-issues.md](known-issues.md), [conventions.md](conventions.md) |

## Active B0 change

- `bootstrap-desktop-shell` — blank Tauri 2 desktop shell, tooling, checks, tests, and project documentation. Capability delta `openspec/changes/bootstrap-desktop-shell/specs/desktop-shell/spec.md` is **pending (missing)**; directory currently has only `.openspec.yaml` and placeholder `README.md`.

## Proposed M1 changes

All 16 M1 change directories exist as **placeholders only**. Their proposal, design, tasks, progress, and delta specs are pending later phases. No M1 code exists and no M1 test has been executed.

| Milestone | Changes |
|---|---|
| M1a foundation | `add-profiles`, `add-profile-storage`, `add-backups`, `add-personalization` (settings/tokens foundation) |
| M1b core ledger | `add-categories`, `add-statement`, `add-accounts`, `add-currencies` |
| M1c planning | `add-planning`, `add-budget-summary` |
| M1d valuation and exchange | `add-holdings`, `add-market-data`, `add-dashboard`, `add-data-exchange` |
| M1e release capabilities | `add-personalization` (full themes), `add-ai-assistant`, `add-support` |

## Verification gaps

- Native launch, resize, close, and built-binary checks must be recorded per target. Windows host checks are the only available host checks; Arch Linux and Ubuntu builds and launches remain pending (GAP-001).
- B0 blank-root tests establish DOM rendering behavior; they do not replace native window verification.
- All 17 change artifacts and delta specs are pending; owner decisions Q01–Q20 and acceptance examples A01–A22 are mapped to planned capabilities in [traceability.md](../project/traceability.md) but their requirement/scenario mappings are explicitly pending (GAP-002, GAP-003).
- `npm run validate:specs` currently fails for all 17 placeholder changes; do not report strict OpenSpec validation as passing until populated and rerun.
- `cargo test` discovers zero Rust tests at B0; the shell compiles and passes fmt/clippy, but that is not Rust test coverage.

## Durable decisions

- [decisions.md](decisions.md) holds DEC IDs covering independent balances, recommendations, profile portability, currency model, human review gates, stack defaults, category archiving, fixed layout/themes, planning closure, optional AI/market/support, and supported target platforms (DEC-011, Q20).
- [lessons.md](lessons.md) holds reusable lessons, including legacy spreadsheet pitfalls attributed to legacy analysis and bootstrap observations about placeholders and tooling.
- [known-issues.md](known-issues.md) separates observed environment or verification blockers from open product questions.
- [conventions.md](conventions.md) holds naming, date, money, dependency, testing, versioning, and verification-state conventions.
