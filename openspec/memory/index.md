# CheapApp memory index

Memory is evidence and context, never authorization to send data, commit, or push. Read `AGENTS.md`, `openspec/RULES.md`, and this file at the start of every session.

## Current handoff

- **State**: B0 bootstrap shell code and tooling remain implemented. Phase 1 foundation documentation and Phases 2–5 specification authoring/reconciliation are complete for this documentation pass; all 17 changes are populated and strict-validated, R5.1 owner-review corrections are applied to project, change, traceability, progress, root, and memory documents, and final documentation verification is recorded. No M1 product feature is implemented or authorized at B0. `openspec/RULES.md` includes permanent public-repository security rules, and `.gitignore` covers secrets, profiles, backups, evidence, build outputs, and user state.
- **Populated and strict-validated changes (17; 85 required artifacts, 182 requirements, 433 scenarios)**: `bootstrap-desktop-shell` (`desktop-shell`), `add-profiles` (`profiles`), `add-profile-storage` (`profile-storage`), `add-backups` (`backups`), `add-categories` (`categories`), `add-statement` (`statement`), `add-accounts` (`accounts`), `add-currencies` (`currencies`), `add-holdings` (`holdings`), `add-planning` (`planning`), `add-budget-summary` (`budget-summary`), `add-market-data` (`market-data`), `add-dashboard` (`dashboard`), `add-personalization` (`personalization`), `add-data-exchange` (`data-exchange`), `add-ai-assistant` (`ai-assistant`), and `add-support` (`support`). Each has `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/<capability>/spec.md`. **No placeholder change remains.** All M1 implementation tasks remain unchecked (393 unchecked; 12 checked bootstrap/changelog items), and all scenarios are planned, not executed tests.
- **Review and owner-reported observation (2026-12-25)**: Phase 2–4 documentation was examined through independent AI review of ZIP snapshots and corrected. None is a documented human sign-off, a review bound to commit `ce53043`, or Git approval. Phase 5 applied R5.1 authoring and reconciliation in the working tree with final verification on 2026-12-26; human review remains pending. The project owner reported manually launching CheapApp on Windows and observing the expected blank window. That is **owner-reported manual observation only**: it is not automated native/built/offline/resize/close verification, DOM-mount re-inspection, review approval, or Linux evidence.
- **Latest verified state (2026-12-26, Phase 5 final documentation verification, Windows host)**:
  - `npm run typecheck` passed.
  - `npm run lint` passed (`eslint . --max-warnings 0`).
  - `npm test` passed: 2 files, 28 tests (6 blank-root + 22 native-smoke helper fixtures).
  - `npm run build` passed: strict typecheck plus Vite production build (16 modules transformed).
  - `npm run validate:specs` passed: `Totals: 17 passed, 0 failed (17 items)`.
  - Static documentation audit found 17 populated changes, 85 required artifacts, 182 requirements, 433 scenarios, no missing artifact or scenario coverage, no requirement body over 500 characters (maximum 497), no Cyrillic characters in authored Markdown, and no broken local Markdown links across 122 scanned Markdown files. Planned scenarios and requirement/scenario counts remain specification evidence only.
  - `cargo fmt --manifest-path src-tauri/Cargo.toml --check`, `cargo check --manifest-path src-tauri/Cargo.toml`, and `cargo clippy --manifest-path src-tauri/Cargo.toml -- -D warnings` passed; `cargo test --manifest-path src-tauri/Cargo.toml` discovered zero tests (expected for B0 shell), reported honestly. No application source changed in this documentation pass.
  - No M1 code, live provider requests, native smoke, or executed M1 tests exist. All 17 change progress logs include the final Phase 5 verification entry. No new archive or independent AI/human review is claimed for this working tree.
- **Resolved decisions/questions**: DEC-014/IR-002 selected-period historical coverage anchor is owner-accepted: selected month if closed, otherwise the most recent closed month before it. Phase 5 R5.1 decisions DEC-015–DEC-022 are accepted for M1 specification/planning only. OQ-003 is resolved as Russian and English UI at launch; repository authoring remains English.
- **Native verification**: Automated native smoke remains NOT RUN on every host. The hardened harness uses isolated loopback debugging, exact run-mode origins, owned process/window guards, mode-separated private output in OS temp, isolated app state, and normal-exit assertions. Owner-reported manual Windows blank-window observation exists only for that manual observation; automated Windows dev/built smoke, real offline launch observation, resize/close, Arch Linux, and Ubuntu checks remain pending; Windows evidence would not verify Linux (GAP-001, GAP-003, GAP-005).
- **Security audit**: Previous local PowerShell/Git scans found no secrets or private keys in tracked/untracked content or history; `gitleaks` and `rg` were unavailable, so coverage is limited and must not be called complete security. `git ls-files` does not list `CheapApp-review.zip`: commit `ce53043` removed it from the current tree, but the archive remains in Git history and Git metadata has personal author PII (GAP-006, GAP-007). History/author remediation requires human approval. Phase 5 added documentation only, no credentials, provider calls, or prototype assets.
- **Git state**: branch `main` at `853ed67` tracking `origin/main` (0 ahead / 0 behind). All Phase 5 edits are unstaged/untracked, the Git index is untouched (no staged paths), and nothing was committed, pushed, archived, or published. Stop for human review before any Git action.
- **Next action**: human review of the final Phase 5 working-tree diff and verification report. After approval, the next executable B0 check is the hardened native harness on Windows (build first, stop Vite, then run built and dev modes), record a real offline launch, resize/close, and update `bootstrap-desktop-shell/progress.md`; Arch/Ubuntu checks require available hosts. M1 implementation remains unauthorized at B0, and planned M1 verification in DEC-014–DEC-022/change tasks is future work.

## Documents by domain

| Domain | Documents |
|---|---|
| Product intent and boundaries | [product.md](../project/product.md), [traceability.md](../project/traceability.md) |
| Technical baseline and stack | [tech-stack.md](../project/tech-stack.md), [architecture.md](../project/architecture.md) |
| Security and privacy | [security.md](../project/security.md) |
| Visual and interaction system | [design-system.md](../project/design-system.md) |
| Delivery sequencing | [roadmap.md](../project/roadmap.md) |
| Standing agent rules | [RULES.md](../RULES.md), [config.yaml](../config.yaml) |
| Review and handoff | [CheapApp-Phase-1-Review.md](../CheapApp-Phase-1-Review.md), [CheapApp-Phase-3-Review.md](../CheapApp-Phase-3-Review.md), [CheapApp-Phase-4-Review.md](../CheapApp-Phase-4-Review.md) |
| Master specification | [CheapApp-Master-Spec.md](../CheapApp-Master-Spec.md) |
| Durable memory | [decisions.md](decisions.md), [lessons.md](lessons.md), [known-issues.md](known-issues.md), [conventions.md](conventions.md) |

## Active B0 change

- `bootstrap-desktop-shell` — blank Tauri 2 desktop shell, tooling, checks, tests, and project documentation. All five artifacts exist and `specs/desktop-shell/spec.md` passes strict validation. B01–B04 automated native evidence remains pending; the owner-reported manual Windows blank-window observation is recorded separately; B05 blank-root tests are implemented and pass. Independent AI review of earlier ZIP snapshots is recorded; no human sign-off is documented and the final Phase 5 working tree is pending human review.

## Proposed M1 changes

All 16 M1 capability changes are populated with proposal, design, tasks, progress, and delta spec (five artifacts each; 80 M1 artifacts plus five B0 artifacts = 85). No M1 code or executed M1 tests exist.

| Milestone | Changes |
|---|---|
| M1a foundation | `add-profiles`, `add-profile-storage`, `add-backups`, `add-personalization` (R5.1 six-destination shell, complete themes, settings foundation, RU/EN launch localization) |
| M1b core ledger | `add-categories`, `add-statement`, `add-accounts`, `add-currencies` |
| M1c planning | `add-planning`, `add-budget-summary` |
| M1d valuation and exchange | `add-holdings`, `add-market-data`, `add-dashboard`, `add-data-exchange` |
| M1e release capabilities | `add-personalization` (M1e completion), `add-ai-assistant`, `add-support` |

## Verification gaps

- Automated native launch, resize, close, built-binary smoke, and real offline launch must be recorded per target. Owner-reported manual Windows blank-window observation is recorded but is not automated/built/offline/resize/close evidence; Windows host checks are the only available host checks; Arch Linux and Ubuntu builds/launches remain pending (GAP-001, GAP-003, GAP-005).
- Unit/DOM tests and 22 synthetic harness fixtures do not replace native window verification or prove Linux behavior.
- GAP-002 (four placeholder changes) is resolved: no placeholder remains and strict validation passes 17/17. All M1 requirements/scenarios remain unimplemented and unexecuted.
- `cargo test` discovers zero Rust tests at B0; the shell compiles and passes fmt/clippy, which is not Rust test coverage (GAP-004).
- Local security scans lack `gitleaks`/`rg` and did not upload content anywhere; the review archive was removed from the current tree by `ce53043` but remains in history, and Git author PII remains open (GAP-006, GAP-007).
- Cross-change mappings are specified for all 17 changes, Q01–Q20, A01–A22, B01–B05, and DEC-014–DEC-022. Q01–Q20, DEC-014–DEC-022, and A01–A22 remain specified/planned, not executed; OQ-003 is resolved as RU/EN launch localization. OQ-001, OQ-002, and OQ-004–OQ-015 remain open and do not block B0. Planned tests listed in decisions and tasks are future obligations.
- Backup ownership verification and safe retention behavior remain open implementation-review item IR-001. IR-002 (selected-period anchor) is resolved and recorded as accepted DEC-014.

## Durable decisions

- [decisions.md](decisions.md) holds DEC-001–DEC-022 covering independent balances, recommendations, portable profiles/backups, currency model, human review gates, stack defaults, category archiving, fixed layout/themes, planning closure and intentional closed-month actions, optional AI/market/support, supported target platforms (Q20), `currency-policy-v1` exact money precision/rounding, shared pending-conversion/aggregate-rounding/coverage-ownership contracts, accepted selected-period coverage anchor (DEC-014), R5.1 shell/themes/accessibility (DEC-015), Statement suggestions/local history (DEC-016), Planning layout/targets/allocation slot (DEC-017), equity classification/weights/maps (DEC-018), Home Share preview/local PNG (DEC-019), AI Chat/permissions/tools/proposals (DEC-020), Support eligibility/destinations/privacy (DEC-021), and RU/EN launch localization with profile-isolated synchronized/transient-safe preferences (DEC-022).
- [lessons.md](lessons.md) holds reusable lessons LES-001–LES-019, including legacy spreadsheet pitfalls, bootstrap observations, native evidence identity/exit lessons, owner-reported observation boundaries, ZIP review provenance, POSIX ZIP path normalization, separating closure side effects, naming period-coverage anchors, reference-only prototype handling, shared-contract reconciliation, unresolved destinations, stale-count reconciliation, and distinguishing accepted design decisions from implementation.
- [known-issues.md](known-issues.md) separates observed verification/security gaps GAP-001–GAP-007 from open product questions and implementation-review items IR-001. OQ-003 and IR-002 are recorded there as resolved; OQ-001, OQ-002, and OQ-004–OQ-015 remain open.
- [conventions.md](conventions.md) holds naming, date, money, R5.1 UI/interaction, dependency, testing, versioning, and verification-state conventions.
