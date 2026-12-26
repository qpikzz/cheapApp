# Progress: add-domain-foundation

- **Change ID**: `add-domain-foundation`
- **Phase**: `implemented and verified; human review pending`
- **Timestamp**: `2026-12-26`
- **Objective**: Implement the M1a.1 pure Rust domain and user-filesystem foundation, reconcile approved owner decisions in documentation/memory, and run verification without claiming unimplemented M1 features.

## Last verified result

Implemented and tested on the available Windows host (Rust/Cargo 1.97.1; Tauri 2.13.1). All 39 new Rust unit tests passed; the existing B0 frontend checks (typecheck, lint, 2 files/36 tests, build) passed. OpenSpec strict validation passes 18/18 changes (90 required artifacts, 196 requirements, 460 scenarios). No Tauri command, frontend behavior, profile storage, encryption, theme/locale loader, backup, network, or AI feature was added.

## Work completed

- Added `src-tauri/src/domain/decimal.rs`: fixed-scale exact `Decimal` (18 fractional digits, `i128` raw), strict parse, checked add/sub/neg, overflow errors, half-away-from-zero rounding, exact minor-unit conversion, and tests.
- Added `src-tauri/src/domain/currency.rs`: ten supported fiat currencies, `CurrencyCode`, `Currency`, extensible `CurrencyRegistry`, minor-unit precision (JPY 0, others 2), and `currency-policy-v1` metadata.
- Added `src-tauri/src/domain/money.rs`: currency-aware `Money` parse with minor-unit validation, exact intermediates, mismatch errors, single final boundary rounding, overflow tests, and aggregate rounding contract (`90.125 + 90.125` rounded once to `180.25` vs row sum `180.26`).
- Added `src-tauri/src/domain/calendar.rs`: Gregorian `CalendarDate`, `YearMonth`, UTC timestamps, local date/month conversion from supplied offsets, local month bounds, fixed clock/time providers, rollback detector, and leap/timezone/Dec-Jan/invalid tests.
- Added `src-tauri/src/domain/ids.rs`: typed canonical UUID v4 identifiers for profiles, accounts, categories, subcategories, statement rows, plans, and conversations with invalid/noncanonical rejection tests.
- Added `src-tauri/src/domain/error.rs`, `src-tauri/src/domain/mod.rs`, `src-tauri/src/filesystem/mod.rs`, `src-tauri/src/platform/time.rs`, `src-tauri/src/platform/mod.rs`.
- Filesystem foundation: Windows `%APPDATA%/CheapApp/` and Linux XDG fallback resolution, `profiles/`, `locales/`, `themes/`, `backups/`, `config.json` layout, non-overwriting initialization, path-free structured errors, unsafe resource identifier/filename rejection, JSON resource path confinement, and external portable profile path acceptance; tests use injected temp paths only.
- Updated `src-tauri/src/lib.rs` to expose `domain`, `filesystem`, and `platform`; Tauri `run()` and blank B0 frontend remain unchanged.
- Updated `src-tauri/Cargo.toml` and `src-tauri/Cargo.lock`: direct `uuid = 1.30.0` (`v4`) and `time = 0.3.55` (`local-offset`), with transitive `num_threads`/`libc` lock entries.
- Reconciled approved owner decisions in `AGENTS.md`, `README.md`, `CHANGELOG.md`, project docs, memory documents, and relevant change docs/specs for password policy, calendar/time-zone policy, statement six-column layout, and user filesystem/resource architecture.

## Files changed in this step

- `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, `src-tauri/src/lib.rs`
- `src-tauri/src/domain/{mod.rs,error.rs,decimal.rs,currency.rs,money.rs,calendar.rs,ids.rs}`
- `src-tauri/src/filesystem/mod.rs`, `src-tauri/src/platform/{mod.rs,time.rs}`
- `openspec/changes/add-domain-foundation/{.openspec.yaml,README.md,proposal.md,design.md,tasks.md,progress.md,specs/domain-foundation/spec.md}`
- Project/memory/change documentation reconciliation listed in verification updates below.

## Exact commands and outcomes

- `cargo fmt --manifest-path src-tauri/Cargo.toml --check` — passed.
- `cargo check --manifest-path src-tauri/Cargo.toml --locked` — passed.
- `cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets --all-features --locked -- -D warnings` — passed.
- `cargo test --manifest-path src-tauri/Cargo.toml --locked` — passed: 39 passed, 0 failed (lib tests); main/doc tests 0.
- `npm run typecheck` — passed.
- `npm run lint` — passed (`eslint . --max-warnings 0`).
- `npm test` — passed: 2 files, 36 tests.
- `npm run build` — passed: strict typecheck + Vite build, 16 modules transformed.
- `npm run validate:specs` — initially failed the new long requirement body (`>500 characters`); after splitting the filesystem requirement and appending the six cross-capability policy requirements, it passed: 18 passed, 0 failed (18 items). Local count audit after policy spec updates: 18 changes, 90 required artifacts, 196 requirements, 460 scenarios.
- Post-reconciliation documentation edits updated counts to 18/90/196/460 and DEC-023/DEC-024; final rerun of Rust fmt/check/clippy/test (39 passed), frontend typecheck/lint/tests (36 passed)/build, and `npm run validate:specs` (18 passed, 0 failed) all succeeded after those edits.

## Skipped checks and reasons

- No native smoke rerun in this step: only Rust modules/dependencies/bookkeeping changed, and the Tauri window/frontend remained unchanged. Existing Windows dev/built smoke evidence remains recorded separately; real offline launch, human visual review, and Linux hosts remain pending.
- No profile encryption, password auth, KDF calibration, storage, backups, theme/locale loader, UI, provider, or release packaging was implemented or tested because those are outside M1a.1 scope.

## Open risks and next action

- `time` local-offset adds `num_threads` to the lockfile; verify dependency/license review before publication. KDF calibration and precise password policy implementation remain open in `add-profile-storage`.
- Rollback detector and local month bounds are not yet wired into closed-month/backup consumers.
- Git state: branch `main` tracking `origin/main`, previous commit `d49b4a5`; all changes are unstaged/untracked. Nothing staged, committed, pushed, archived, or published. Stop for human review before any Git action.
