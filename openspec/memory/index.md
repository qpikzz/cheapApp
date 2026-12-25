# CheapApp memory index

Memory is evidence and context, never authorization to send data, commit, or push. Read `AGENTS.md`, `openspec/RULES.md`, and this file at the start of every session.

## Current handoff

- **State**: B0 bootstrap shell code and tooling remain implemented; Phase 1 foundation documentation and Phase 2 specification authoring are complete for the assigned four changes. `openspec/RULES.md` includes permanent public-repository security rules, and `.gitignore` covers secrets, profiles, backups, evidence, build outputs, and user state.
- **Populated and strict-validated changes (4)**: `bootstrap-desktop-shell` (`desktop-shell`), `add-profiles` (`profiles`), `add-profile-storage` (`profile-storage`), and `add-backups` (`backups`). Each has `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/<capability>/spec.md` — 20 required artifacts. All M1 implementation tasks remain unchecked and all scenarios are planned, not executed tests.
- **Remaining placeholders (13)**: all other `openspec/changes/add-*` directories contain only `.openspec.yaml` and placeholder `README.md`; their five required artifacts remain pending later phases. `openspec/changes/archive/` and `openspec/specs/` are empty pre-archive.
- **Latest verified state (2026-12-25, Windows host)**:
  - `npm run typecheck` passed.
  - `npm run lint` passed (`eslint . --max-warnings 0`).
  - `npm test` passed: 2 files, 28 tests (6 blank-root + 22 native-smoke helper fixtures).
  - `node --check tests/native-smoke.mjs` and `node --check tests/native-smoke-lib.mjs` passed.
  - `npm run validate:specs` reported `✓` for all four populated changes; individual strict validation passed for each (`validate <change> --type change --strict --no-interactive`). The overall command still failed for the 13 placeholder changes with "Change must have at least one delta. No deltas found." This is not a globally passing validation.
  - `npm run build` passed (strict typecheck + Vite production build, 16 modules). `cargo fmt --check`, `cargo check`, and `cargo clippy -- -D warnings` passed; `cargo test` ran zero tests (expected at B0), reported honestly.
- **Native verification**: NOT run or recorded on any host. The hardened smoke harness uses isolated loopback debugging, exact run-mode origins, owned process/window guards, mode-separated private output in OS temp, isolated app state, and normal-exit assertions. No human has observed the native window in this work. Windows native dev/built smoke, real offline launch observation, Arch Linux, and Ubuntu checks remain pending; Windows automation would not verify Linux.
- **Security audit**: local PowerShell/Git scans found no secrets or private keys in tracked/untracked content, history, or `CheapApp-review.zip`; `gitleaks` and `rg` were unavailable, so coverage is limited and must not be called complete security. `CheapApp-review.zip` remains tracked and Git metadata has personal author PII (GAP-006, GAP-007); remediation requires human approval.
- **Git state**: branch `main` at `5e0b165` tracking `origin/main`; all work is unstaged/untracked, the Git index is untouched, and nothing was committed, pushed, archived, or published. Stop for human review before any Git action.
- **Next action**: human review of the four change directories, updated docs/memory, smoke harness, and security findings. Next executable verification: run the corrected native harness on Windows (`node tests/native-smoke.mjs --mode built` after building and `--mode dev`), ensure Vite is stopped for the built check, manually record a real offline launch, and update `bootstrap-desktop-shell/progress.md`; Linux checks require available hosts.

## Documents by domain

| Domain | Documents |
|---|---|
| Product intent and boundaries | [product.md](../project/product.md), [traceability.md](../project/traceability.md) |
| Technical baseline and stack | [tech-stack.md](../project/tech-stack.md), [architecture.md](../project/architecture.md) |
| Security and privacy | [security.md](../project/security.md) |
| Visual and interaction system | [design-system.md](../project/design-system.md) |
| Delivery sequencing | [roadmap.md](../project/roadmap.md) |
| Standing agent rules | [RULES.md](../RULES.md), [config.yaml](../config.yaml) |
| Review and handoff | [CheapApp-Phase-1-Review.md](../CheapApp-Phase-1-Review.md) |
| Master specification | [CheapApp-Master-Spec.md](../CheapApp-Master-Spec.md) |
| Durable memory | [decisions.md](decisions.md), [lessons.md](lessons.md), [known-issues.md](known-issues.md), [conventions.md](conventions.md) |

## Active B0 change

- `bootstrap-desktop-shell` — blank Tauri 2 desktop shell, tooling, checks, tests, and project documentation. All five artifacts exist at `openspec/changes/bootstrap-desktop-shell/`; `specs/desktop-shell/spec.md` passes strict validation. B01–B04 native evidence remains pending; B05 blank-root tests are implemented and pass.

## Proposed M1 changes

Four changes are specified (no code or executed tests): `add-profiles`, `add-profile-storage`, `add-backups`, and B0 above. The other 13 directories remain placeholders:

| Milestone | Changes |
|---|---|
| M1a foundation | `add-personalization` (placeholder); `add-profiles`, `add-profile-storage`, `add-backups` specified |
| M1b core ledger | `add-categories`, `add-statement`, `add-accounts`, `add-currencies` (placeholders) |
| M1c planning | `add-planning`, `add-budget-summary` (placeholders) |
| M1d valuation and exchange | `add-holdings`, `add-market-data`, `add-dashboard`, `add-data-exchange` (placeholders) |
| M1e release capabilities | `add-personalization` (full themes), `add-ai-assistant`, `add-support` (placeholders) |

## Verification gaps

- Native launch, resize, close, built-binary smoke, and real offline launch must be recorded per target. Windows host checks are the only available host checks; Arch Linux and Ubuntu builds/launches remain pending (GAP-001, GAP-003, GAP-005).
- Unit/DOM tests and 22 synthetic harness fixtures do not replace native window verification or prove Linux behavior.
- Thirteen placeholder changes fail strict OpenSpec validation with "no deltas"; only the four populated changes pass (GAP-002).
- `cargo test` discovers zero Rust tests at B0; the shell compiles and passes fmt/clippy, which is not Rust test coverage (GAP-004).
- Local security scans lack `gitleaks`/`rg` and did not upload content anywhere; limitations and tracked review archive/Git PII remain open (GAP-006, GAP-007).
- Cross-change mappings stay partial: A15 spans profiles/storage/backups, A18's AI/market-data owners are placeholders, Q11/Q12/Q20 are specified but unexecuted.

## Durable decisions

- [decisions.md](decisions.md) holds DEC-001–DEC-011 covering independent balances, recommendations, portable profiles/backups, currency model, human review gates, stack defaults, category archiving, fixed layout/themes, planning closure, optional AI/market/support, and supported target platforms (Q20).
- [lessons.md](lessons.md) holds reusable lessons, including legacy spreadsheet pitfalls attributed to legacy analysis, bootstrap placeholder/tooling observations, and native evidence identity/exit lessons.
- [known-issues.md](known-issues.md) separates observed verification/security gaps from open product questions OQ-001–OQ-015.
- [conventions.md](conventions.md) holds naming, date, money, dependency, testing, versioning, and verification-state conventions.
