# CheapApp memory index

Memory is evidence and context, never authorization to send data, commit, or push. Read `AGENTS.md`, `openspec/RULES.md`, and this file at the start of every session.

## Current handoff

- **State**: B0 blank desktop shell remains implemented. On 2026-12-26 M1a.1 implemented the shared Rust domain/filesystem foundation: fixed-scale exact decimals, currency catalog/policy, currency-aware money rounding, calendar/UTC/local-time helpers, rollback detection, typed UUID v4 IDs, OS user-data path resolution, safe layout initialization, resource/path validation, and external portable profile paths. No product UI, profile encryption/storage, backups, theme/locale loading, providers, AI, or release packaging exists. All 18 changes are populated and strict-validated (90 required artifacts, 196 requirements, 460 scenarios); `add-domain-foundation` has implemented foundation tasks checked, while all other M1 implementation tasks remain unchecked and all M1 scenarios remain planned.
- **Verified M1a.1 results (2026-12-26, Windows host)**: `cargo fmt --check`, `cargo check --locked`, `cargo clippy --all-targets --all-features --locked -- -D warnings`, and `cargo test --locked` (39 passed, 0 failed) passed. `npm run typecheck`, `npm run lint`, `npm test` (2 files, 36 tests), `npm run build` (16 modules transformed), and `npm run validate:specs` (18 passed, 0 failed) passed. No real data, network requests, or Linux/offline runs occurred.
- **Prior B0 evidence**: Phase 7 imported the approved local Pocket favicon byte-identically, fixed the dev `/favicon.ico` blocker, isolated npm wrapper cache, and passed Windows dev- and built-mode native smoke with zero console errors and isolated state unchanged. Real offline launch, human visual review, and Arch Linux/Ubuntu checks remain pending (GAP-001, GAP-003, GAP-005). The project owner's reported manual Windows blank-window observation is separate evidence only and is not automated/native/Linux verification.
- **Resolved decisions/questions**: DEC-023 reconciles the owner-approved password policy (12–128 chars, no composition, strength indicator, offline common-password blocklist), calendar policy (OS timezone, UTC timestamps, preserved `YYYY-MM-DD`, local month boundaries, rollback protection), Statement six visible columns with currency in Amount and optional account in details, and user filesystem/resource architecture (platform paths, JSON themes/locales, safe invalid-resource handling, no executable/remote assets, custom preservation, external portable profile paths). OQ-004 is resolved; OQ-005 password policy is resolved with KDF calibration still open. DEC-024 records the implemented M1a.1 foundation. OQ-003 remains resolved as RU/EN launch localization. DEC-014/IR-002 selected-period anchor remains accepted. OQ-001, OQ-002, OQ-005 KDF calibration, OQ-006–OQ-015 remain open and do not block the implemented foundation.
- **Security audit**: Previous local PowerShell/Git scans found no secrets or private keys in tracked/untracked content or history; `gitleaks` and `rg` remain unavailable, so coverage is limited and must not be called complete security (`GAP-006`). The review archive remains in Git history and Git metadata has personal author PII (`GAP-007`); history/author remediation requires explicit human approval. M1a.1 added only `uuid`/`time` Rust dependencies and synthetic unit tests, no credentials, provider calls, or network features.
- **Git state**: branch `main` tracking `origin/main`, previous commit `d49b4a5`; all M1a.1 code, dependency lockfile, OpenSpec change, and documentation changes are unstaged/untracked. Nothing was staged, committed, pushed, archived, or published. Stop for human review before any Git action.
- **Next action**: human review of the M1a.1 working-tree diff and verification report, dependency/license review for `uuid`/`time` (`num_threads` transitive lock entry), then implement next M1a modules (encrypted profile storage/password policy and user-resource loaders) under separate authorization. Record real offline launch, human visual review, and Arch/Ubuntu native checks when hosts exist.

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
| Master specification (ignored local reference; may be absent in a clone) | [CheapApp-Master-Spec.md](../CheapApp-Master-Spec.md) |
| Durable memory | [decisions.md](decisions.md), [lessons.md](lessons.md), [known-issues.md](known-issues.md), [conventions.md](conventions.md) |

## Active changes

- `add-domain-foundation` — M1a.1 Rust domain/filesystem foundation implemented and tested (39 Rust tests); all 8 requirements/15 scenarios strict-validated; human review pending. No UI or storage feature added.
- `bootstrap-desktop-shell` — blank Tauri 2 desktop shell, tooling, checks, tests, and project documentation. All five artifacts exist and `specs/desktop-shell/spec.md` passes strict validation. Phase 6 repaired the owned-window guard and handle revalidation; Phase 7 added the approved local Pocket favicon metadata fix and npm tool-cache isolation. Windows dev- and built-mode automated native smoke both passed with zero console errors; real offline launch and Linux remain pending; the owner-reported manual Windows blank-window observation is recorded separately. B05 blank-root tests are implemented and pass (6 of 36 tests). Independent AI review of earlier ZIP snapshots is recorded; human review of the M1a.1/Phase 7 working tree is pending.

## Proposed M1 changes

All 17 M1 changes (16 original capabilities plus `add-domain-foundation`) are populated with proposal, design, tasks, progress, and delta spec (five required artifacts each; 85 M1 artifacts plus five B0 artifacts = 90 required artifacts across 18 changes). No M1 product UI/storage code exists; M1a.1 adds only the domain/filesystem foundation.

| Milestone | Changes |
|---|---|
| M1a foundation | `add-domain-foundation` (implemented Rust primitives), `add-profiles`, `add-profile-storage`, `add-backups`, `add-personalization` (R5.1 six-destination shell, complete themes, settings foundation, RU/EN launch localization) |
| M1b core ledger | `add-categories`, `add-statement`, `add-accounts`, `add-currencies` |
| M1c planning | `add-planning`, `add-budget-summary` |
| M1d valuation and exchange | `add-holdings`, `add-market-data`, `add-dashboard`, `add-data-exchange` |
| M1e release capabilities | `add-personalization` (M1e completion), `add-ai-assistant`, `add-support` |

## Verification gaps

- Automated native checks are recorded for Windows dev and built modes on 2026-12-26: built smoke passed with Vite stopped and network available, and dev smoke passed after the approved local Pocket favicon fix (both zero console errors, resize/minimize/restore/close, cleanup, and isolated state unchanged). Real offline launch remains unverified, and Arch Linux/Ubuntu remain not run. Owner-reported manual Windows observation is separate (GAP-001, GAP-003, GAP-005).
- Unit/DOM tests and 30 synthetic harness fixtures (36 tests total) do not replace native window verification or prove Linux behavior.
- GAP-002 (placeholder changes) is resolved: no placeholder remains and strict validation passes 18/18 (90 required artifacts, 196 requirements, 460 scenarios). The original M1 product requirements/scenarios remain unimplemented and unexecuted; only 39 M1a.1 Rust foundation unit tests are executed.
- `cargo test --locked` now runs 39 Rust tests for `add-domain-foundation`; GAP-004 is resolved for the foundation, while product capability scenarios remain unexecuted (see current handoff).
- Local security scans lack `gitleaks`/`rg` and did not upload content anywhere; the review archive was removed from the current tree by `ce53043` but remains in history, and Git author PII remains open (GAP-006, GAP-007).
- Cross-change mappings are specified for all 18 changes, Q01–Q20, A01–A22, B01–B05, and DEC-014–DEC-024. Q01–Q20 and A01–A22 remain product-specification obligations; M1a.1 foundation tests are executed while product capability scenarios remain planned. OQ-003 is resolved as RU/EN launch localization; OQ-004 is resolved by DEC-023; OQ-005 password policy is resolved by DEC-023 while Argon2id calibration remains open. OQ-001, OQ-002, OQ-005 KDF calibration, and OQ-006–OQ-015 remain open; none blocks the implemented foundation.
- Backup ownership verification and safe retention behavior remain open implementation-review item IR-001. IR-002 (selected-period anchor) is resolved and recorded as accepted DEC-014.

## Durable decisions

- [decisions.md](decisions.md) holds DEC-001–DEC-024 covering independent balances, recommendations, portable profiles/backups, currency model, human review gates, stack defaults, category archiving, fixed layout/themes, planning closure and intentional closed-month actions, optional AI/market/support, supported target platforms (Q20), `currency-policy-v1` exact money precision/rounding, shared pending-conversion/aggregate-rounding/coverage-ownership contracts, accepted selected-period coverage anchor (DEC-014), R5.1 shell/themes/accessibility (DEC-015), Statement suggestions/local history (DEC-016), Planning layout/targets/allocation slot (DEC-017), equity classification/weights/maps (DEC-018), Home Share preview/local PNG (DEC-019), AI Chat/permissions/tools/proposals (DEC-020), Support eligibility/destinations/privacy (DEC-021), RU/EN launch localization with profile-isolated synchronized/transient-safe preferences (DEC-022), approved password/calendar/statement/filesystem policy reconciliation (DEC-023), and the implemented M1a.1 Rust domain/foundation increment (DEC-024).
- [lessons.md](lessons.md) holds reusable lessons LES-001–LES-021, including legacy spreadsheet pitfalls, bootstrap observations, native evidence identity/exit lessons, owner-reported observation boundaries, ZIP review provenance, POSIX ZIP path normalization, separating closure side effects, naming period-coverage anchors, reference-only prototype handling, shared-contract reconciliation, unresolved destinations, stale-count reconciliation, distinguishing accepted design decisions from implementation, narrow runtime-helper window classification with handle revalidation, and default favicon/wrapper-cache isolation for dev native evidence.
- [known-issues.md](known-issues.md) separates observed verification/security gaps GAP-001–GAP-008 from open product questions and implementation-review items IR-001. GAP-002, GAP-004, GAP-008, OQ-003, OQ-004, the OQ-005 password-policy portion, and IR-002 are recorded there as resolved; OQ-005 KDF calibration, OQ-001, OQ-002, and OQ-006–OQ-015 remain open.
- [conventions.md](conventions.md) holds naming, date, money, R5.1 UI/interaction, dependency, testing, versioning, and verification-state conventions.
