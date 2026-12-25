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
- OpenSpec project configuration, standing agent rules, memory files, and placeholder change directories for `bootstrap-desktop-shell` and the 16 proposed M1 capability changes.
- Phase 1 project foundation documents: `README.md`, `CHANGELOG.md`, `openspec/project/product.md`, `tech-stack.md`, `architecture.md`, `security.md`, `design-system.md`, `roadmap.md`, and `traceability.md`.
- Mandatory verification and reporting integrity rules and permanent public-repository security requirements in `openspec/RULES.md`.
- Complete change artifacts and strict-validated delta specs for `bootstrap-desktop-shell`, `add-profiles`, `add-profile-storage`, and `add-backups` (20 required artifacts).
- Complete change artifacts and strict-validated delta specs for `add-categories`, `add-statement`, `add-accounts`, `add-currencies`, and `add-holdings` (25 additional required artifacts; 45 total across nine populated changes).
- Native smoke helper library and 22 synthetic fixture tests covering owned loopback target selection, exact run-mode origins, ambiguity rejection, process ownership, normal and abnormal exit handling, mode-separated output, and repository-output refusal.

### Changed

- Reconciled `openspec/memory/` documents with actual repository state: corrected placeholder change status, fixed broken links, added owner decision Q20 coverage, corrected decision attribution, fixed a typo, and separated verified from planned work.
- Updated `AGENTS.md`, `README.md`, project documents, and memory so the then-four populated changes and 13 remaining placeholders were reported accurately; Phase 3 reconciliation now records nine populated changes, 45 artifacts, and 8 placeholders, plus the owner-reported manual Windows blank-window observation.
- Hardened native smoke scripts with isolated loopback debugging endpoints, owned process and single-window checks, per-mode private evidence outside the repository, isolated application state, and explicit dev/built exit reporting.
- Corrected design-system strong-border contrast values and extended `.gitignore` for secrets, profiles, backups, evidence, build outputs, and user application data.

### Fixed

- ESLint configuration now declares Node.js globals for `tests/native-smoke.mjs`, fixing the previously reported `no-undef` errors.
- Native smoke verification no longer accepts unrelated or ambiguous debugging targets, discards nonzero/terminated exits, reuses a shared report path, or writes evidence inside the repository.

### Pending (not completed)

- Proposal, design, task list, progress log, and delta spec for the 8 remaining placeholder `add-*` changes (`add-planning`, `add-budget-summary`, `add-market-data`, `add-dashboard`, `add-personalization`, `add-data-exchange`, `add-ai-assistant`, `add-support`) remain pending later phases. Placeholder directories are not treated as completed work.
- Automated native dev/built smoke, real offline launch, resize/close, and per-target evidence for Windows, Arch Linux, and Ubuntu remain pending. The owner-reported manual Windows blank-window observation is recorded separately from automated harness evidence.
- All M1 product implementation and tests remain unstarted.
