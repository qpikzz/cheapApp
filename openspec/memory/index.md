# CheapApp memory index

Memory is evidence and context, never authorization to send data, commit, or push. Read `AGENTS.md`, `openspec/RULES.md`, and this file at the start of every session.

## Current handoff

- **State**: B0 bootstrap shell code and tooling remain implemented. Phase 1 foundation documentation, Phase 2 specification authoring, and Phase 3 financial-core specification authoring are complete for this documentation pass. `openspec/RULES.md` includes permanent public-repository security rules, and `.gitignore` covers secrets, profiles, backups, evidence, build outputs, and user state.
- **Populated and strict-validated changes (9, 45 required artifacts)**: `bootstrap-desktop-shell` (`desktop-shell`), `add-profiles` (`profiles`), `add-profile-storage` (`profile-storage`), `add-backups` (`backups`), `add-categories` (`categories`), `add-statement` (`statement`), `add-accounts` (`accounts`), `add-currencies` (`currencies`), and `add-holdings` (`holdings`). Each has `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/<capability>/spec.md`. All M1 implementation tasks remain unchecked and all scenarios are planned, not executed tests.
- **Remaining placeholders (8)**: `add-planning`, `add-budget-summary`, `add-market-data`, `add-dashboard`, `add-personalization`, `add-data-exchange`, `add-ai-assistant`, and `add-support` contain only `.openspec.yaml` and placeholder `README.md`; their five required artifacts remain pending later phases. `openspec/changes/archive/` and `openspec/specs/` are empty pre-archive.
- **Review and owner-reported observation (2026-12-25)**: Phase 2 documentation passed independent human review for committed snapshot `ce53043`. The project owner reported manually launching CheapApp on Windows and observing the expected blank window. That is **owner-reported manual observation only**: it is not automated native/built/offline/resize/close verification, DOM-mount re-inspection, or Linux evidence.
- **Latest verified state (2026-12-25, Windows host)**:
  - `npm run typecheck` passed.
  - `npm run lint` passed (`eslint . --max-warnings 0`).
  - `npm test` passed: 2 files, 28 tests (6 blank-root + 22 native-smoke helper fixtures).
  - `node --check tests/native-smoke.mjs` and `node --check tests/native-smoke-lib.mjs` passed.
  - Per-change strict validation passed for all nine populated changes using `npm run openspec -- validate <change> --type change --strict --no-interactive`. `npm run validate:specs` reported `✓` for all nine populated changes but the overall command failed for the 8 placeholder changes with "Change must have at least one delta. No deltas found." This is not a globally passing validation.
  - `npm run build` passed (strict typecheck + Vite production build, 16 modules). `cargo fmt --check`, `cargo check`, and `cargo clippy -- -D warnings` passed; `cargo test` ran zero tests (expected at B0), reported honestly.
  - Requirement body lengths in the five Phase 3 specs were checked below 500 characters; no over-limit body was reported.
- **Native verification**: Automated native smoke remains NOT RUN on every host. The hardened harness uses isolated loopback debugging, exact run-mode origins, owned process/window guards, mode-separated private output in OS temp, isolated app state, and normal-exit assertions. Owner-reported manual Windows blank-window observation exists only for that manual observation; automated Windows dev/built smoke, real offline launch observation, resize/close, Arch Linux, and Ubuntu checks remain pending; Windows evidence would not verify Linux.
- **Security audit**: local PowerShell/Git scans found no secrets or private keys in tracked/untracked content or history; `gitleaks` and `rg` were unavailable, so coverage is limited and must not be called complete security. `git ls-files` no longer lists `CheapApp-review.zip`: commit `ce53043` removed it from the current tree, but the archive remains in Git history and Git metadata has personal author PII (GAP-006, GAP-007). History/author remediation requires human approval.
- **Git state**: branch `main` at `ce53043` tracking `origin/main` (ahead 1); Phase 3 edits are unstaged/untracked, the Git index is untouched, and nothing was committed, pushed, archived, or published. Stop for human review before any Git action.
- **Next action**: human review of the Phase 3 change artifacts, reconciled project docs/memory, and current diff. Next executable verification: run the corrected native harness on Windows (`node tests/native-smoke.mjs --mode built` after building and `--mode dev`), ensure Vite is stopped for the built check, manually record a real offline launch, and update `bootstrap-desktop-shell/progress.md`; Linux checks require available hosts. Later phases must populate the remaining 8 placeholder specs; no M1 implementation is authorized at B0.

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

- `bootstrap-desktop-shell` — blank Tauri 2 desktop shell, tooling, checks, tests, and project documentation. All five artifacts exist at `openspec/changes/bootstrap-desktop-shell/`; `specs/desktop-shell/spec.md` passes strict validation. B01–B04 automated native evidence remains pending; the owner-reported manual Windows blank-window observation is recorded separately; B05 blank-root tests are implemented and pass. Phase 2 human review is recorded.

## Proposed M1 changes

Nine populated change specs total (including B0 above): `add-profiles`, `add-profile-storage`, `add-backups`, `add-categories`, `add-statement`, `add-accounts`, `add-currencies`, and `add-holdings` (no M1 code or executed tests). The other 8 directories remain placeholders:

| Milestone | Changes |
|---|---|
| M1a foundation | `add-profiles`, `add-profile-storage`, `add-backups` specified; `add-personalization` placeholder |
| M1b core ledger | `add-categories`, `add-statement`, `add-accounts`, `add-currencies` specified |
| M1c planning | `add-planning`, `add-budget-summary` placeholders |
| M1d valuation and exchange | `add-holdings` specified; `add-market-data`, `add-dashboard`, `add-data-exchange` placeholders |
| M1e release capabilities | `add-personalization` (full themes), `add-ai-assistant`, `add-support` placeholders |

## Verification gaps

- Automated native launch, resize, close, built-binary smoke, and real offline launch must be recorded per target. Owner-reported manual Windows blank-window observation is recorded but is not automated/built/offline/resize/close evidence; Windows host checks are the only available host checks; Arch Linux and Ubuntu builds/launches remain pending (GAP-001, GAP-003, GAP-005).
- Unit/DOM tests and 22 synthetic harness fixtures do not replace native window verification or prove Linux behavior.
- Eight placeholder changes fail strict OpenSpec validation with "no deltas"; only the nine populated changes pass (GAP-002).
- `cargo test` discovers zero Rust tests at B0; the shell compiles and passes fmt/clippy, which is not Rust test coverage (GAP-004).
- Local security scans lack `gitleaks`/`rg` and did not upload content anywhere; the review archive was removed from the current tree by `ce53043` but remains in history, and Git author PII remains open (GAP-006, GAP-007).
- Cross-change mappings stay partial: A15 spans profiles/storage/backups; A18's AI/market-data owners are placeholders; A21's market-data/dashboard owners are placeholders; Q04–Q09, Q11, Q12, Q20 are specified but unexecuted.
- Backup ownership verification and safe retention behavior remain explicit implementation-review items (IR-001).

## Durable decisions

- [decisions.md](decisions.md) holds DEC-001–DEC-012 covering independent balances, recommendations, portable profiles/backups, currency model, human review gates, stack defaults, category archiving, fixed layout/themes, planning closure, optional AI/market/support, supported target platforms (Q20), and the `currency-policy-v1` exact money precision/rounding engineering default.
- [lessons.md](lessons.md) holds reusable lessons, including legacy spreadsheet pitfalls attributed to legacy analysis, bootstrap placeholder/tooling observations, native evidence identity/exit lessons, and distinguishing owner-reported manual observation from automated evidence.
- [known-issues.md](known-issues.md) separates observed verification/security gaps from open product questions OQ-001–OQ-015 and implementation-review items IR-001.
- [conventions.md](conventions.md) holds naming, date, money, dependency, testing, versioning, and verification-state conventions.
