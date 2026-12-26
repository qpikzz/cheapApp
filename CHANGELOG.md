# Changelog

All notable changes to CheapApp are documented in this file. Only actual bootstrap changes are recorded; no fictional releases are invented. The application starts at version `0.1.0` with the documented development-only identifier `dev.cheapapp.desktop` until release identity is confirmed.

## Unreleased

### Added

- Tauri 2 desktop shell with one native window titled `CheapApp`, normal OS decorations, and a deliberately blank neutral client area.
- React 19 and strict TypeScript frontend entry point rendering one empty `main[data-testid="cheapapp-blank-root"]` element with a mounted root.
- Local Vite development configuration on `127.0.0.1:1420` with strict port and production output aligned with Tauri `devUrl` and `frontendDist`.
- Rust shell crate (`src-tauri/`) with Cargo manifest, Cargo lockfile, build script, entry points, icons, and minimal capability configuration.
- Root npm scripts for `dev`, `build`, `typecheck`, `test`, `test:watch`, `lint`, `tauri`, `openspec`, and `validate:specs`.
- Non-vacuous Vitest and jsdom blank-root test suite covering mounted blankness, missing mount detection, visible-child detection, visible-text detection, and loud failure when the root element is missing.
- Repeatable native smoke documentation and helper scripts under `tests/`.
- OpenSpec project configuration, standing agent rules, memory files, and change directories for `bootstrap-desktop-shell`, `add-domain-foundation`, and the 16 proposed M1 capability changes.
- M1a.1 pure Rust domain/filesystem foundation: exact fixed-scale decimal/currency/money primitives, calendar/UTC/local-time helpers with rollback detection, typed UUID v4 IDs, user-data path resolution/layout, and safe resource paths (`src-tauri/src/{domain,filesystem,platform}`), with 39 passing unit tests.
- Added `uuid = 1.30.0` (`v4`) and `time = 0.3.55` (`local-offset`) direct Rust dependencies and updated `src-tauri/Cargo.lock` (including `num_threads`/`libc`).
- Added the `add-domain-foundation` change artifacts (8 requirements, 15 scenarios) and appended 6 policy requirements/12 scenarios to `add-statement`, `add-personalization`, `add-profile-storage`, `add-backups`, `add-planning`, and `add-profiles` (total 18 changes, 90 required artifacts, 196 requirements, 460 scenarios).
- Phase 1–5 project foundation documents and reconciliations: `README.md`, `CHANGELOG.md`, `openspec/project/product.md`, `tech-stack.md`, `architecture.md`, `security.md`, `design-system.md`, `roadmap.md`, and `traceability.md`.
- Mandatory verification and reporting integrity rules and permanent public-repository security requirements in `openspec/RULES.md`.
- Complete change artifacts and strict-validated delta specs for `bootstrap-desktop-shell`, `add-profiles`, `add-profile-storage`, and `add-backups` (20 required artifacts).
- Complete change artifacts and strict-validated delta specs for `add-categories`, `add-statement`, `add-accounts`, `add-currencies`, and `add-holdings` (25 additional required artifacts; 45 total across nine populated changes).
- Complete change artifacts and strict-validated delta specs for `add-planning`, `add-budget-summary`, `add-market-data`, and `add-dashboard` (20 additional required artifacts; 65 total across 13 populated changes).
- Complete Phase 5 change artifacts and strict-validated delta specs for `add-personalization`, `add-data-exchange`, `add-ai-assistant`, and `add-support` (20 additional required artifacts; 85 total across all 17 populated changes, 182 requirements, 433 scenarios; no placeholder change remains).
- Native smoke helper library initially with 22 synthetic fixture tests, now 30 covering owned loopback target selection, exact run-mode origins, ambiguity rejection, process ownership, owned app-window selection with verified runtime-helper classification, unknown/duplicate window and changed-handle rejection, normal and abnormal exit handling, mode-separated output, and repository-output refusal.
- Phase 5 R5.1 specification reconciliation for six fixed destinations, collapsible navigation, five themes, RU/EN launch localization, synchronized preferences, Statement suggestions/comment history, Planning allocation/charts/support slot, verified equity classification/weighting, Home Share/Support geometry and sanitized local PNG, ten-switch AI permissions/chat shell, and voluntary support eligibility/destination safety.
- Phase 6 B0 documentation reconciliation: recorded the Windows runtime-helper window finding, built-mode native smoke result, dev-mode `/favicon.ico` blocker, read-only external master-spec reference, and the proposed `136px` hidden-Support standalone Share default.
- Phase 7 B0 favicon metadata fix: imported the approved `CheapApp-Pocket.svg` from the local Phase 5 R5.1 reference archive into `public/CheapApp-Pocket.svg` and linked it from `index.html` as the local SVG favicon, clearing the default `/favicon.ico` 404.

### Changed

- Reconciled M1a.1 owner-approved policies in DEC-023/DEC-024 and current documentation: password 12–128/no composition/offline blocklist with KDF calibration still open, OS timezone with preserved `YYYY-MM-DD` dates and rollback protection, Statement six visible columns with currency in Amount and optional account in details, and user filesystem/resource architecture with declarative JSON resources and no executable/remote assets.
- Reconciled `openspec/memory/` documents with actual repository state across Phases 1–5: corrected placeholder/change counts, fixed broken links, added Q01–Q20 coverage, corrected decision attribution, separated verified from planned work, and recorded DEC-014 acceptance, DEC-015–DEC-022 R5.1 decisions, resolved OQ-003/IR-002, and current verification gaps.
- Updated `AGENTS.md`, `README.md`, all seven project documents, all 16 M1 change progress logs, and memory for Phase 5: 85 required artifacts across 17 populated changes at that historical checkpoint, 182 requirements, 433 scenarios, RU/EN launch localization, R5.1 visual/interaction reconciliation, and current shared-contract boundaries.
- Corrected Phase 3 review findings in the existing financial-core changes: stored-fact duplication, zero-quantity and unavailable-price evaluation order, pending-conversion consumer contracts, and single aggregate rounding with deterministic remainder allocation.
- Reconciled phase status and memory language so independent AI reviews of ZIP snapshots are not described as human sign-off or commit-bound approval; owner-reported manual Windows observation remains separate from automated native evidence.
- Hardened native smoke scripts with isolated loopback debugging endpoints, owned process and single-window checks, per-mode private evidence outside the repository, isolated application state, and explicit dev/built exit reporting.
- Phase 6 narrowed the Windows window guard to exclude only the verified owned `Tao Thread Event Target` runtime helper while preserving all-window diagnostics, added app-handle revalidation before every window action, and included failed resource URLs in console error diagnostics.
- Phase 7 redirected npm's wrapper tool cache to a separate isolated tooling directory during native smoke so npm logs and update checks are not misattributed to CheapApp application state; the application-data snapshots remain enforced.
- Corrected design-system strong-border contrast values and R5.1 ownership phrase, and extended `.gitignore` for secrets, profiles, backups, evidence, build outputs, and user application data.
- Corrected roadmap Home Support/Share placement wording: Home service actions are horizontal beside the Share square, Planning uses vertically stacked actions in its adjacent slot, and hidden Support proposes `136px` as a responsive Share default rather than fixed policy.

### Fixed

- ESLint configuration now declares Node.js globals for `tests/native-smoke.mjs`, fixing the previously reported `no-undef` errors.
- Native smoke verification no longer accepts unrelated or ambiguous debugging targets, discards nonzero/terminated exits, reuses a shared report path, or writes evidence inside the repository.
- Windows native smoke no longer miscounts the valid owned `Tao Thread Event Target` helper as a second application window; built-mode verification passes after a fresh release build with zero console errors and clean exit.
- Dev native smoke now reports the failing resource URL for console errors, exposing the two `/favicon.ico` 404 responses that previously blocked dev-mode verification.
- Windows dev native smoke now completes cleanly with the local approved favicon asset, zero console errors, confirmed process/port cleanup, and isolated application state unchanged; built smoke also re-passed with the fresh release binary.

### Pending (not completed)

- Windows dev- and built-mode automated smoke passed on 2026-12-26 (dev wrapper exit status remains unverified by design; built exit code 0 verified). Real offline launch, human visual review, Linux (Arch/Ubuntu) native checks, and full per-target evidence remain pending. The owner-reported manual Windows blank-window observation is recorded separately from automated harness evidence.
- All M1 product implementation and tests remain unstarted. The 17 change specs are planned/specified documentation only.
- Open product policy OQ-001, OQ-002, and OQ-004–OQ-015 remain open as recorded in `openspec/memory/known-issues.md`; OQ-003 is resolved as RU/EN launch localization. None blocks B0.
