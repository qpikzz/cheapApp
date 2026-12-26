# Proposal: add-domain-foundation

## Why

CheapApp's later financial features need shared, deterministic primitives before any screen or profile storage exists. Spreadsheet-style money calculations drift when binary floating point or repeated display rounding is used, calendar dates shift when the machine time zone changes, and user-installed themes/locales need safe filesystem boundaries. The M1a.1 increment establishes these pure Rust and user-filesystem contracts with executable unit tests while preserving the blank B0 desktop shell.

## What Changes

- Add a fixed-scale exact decimal type with 18 fractional digits, strict parsing, checked arithmetic, half-away-from-zero rounding, and explicit overflow errors.
- Add the ten supported currency codes, minor-unit precision, an extensible registry, and versioned `currency-policy-v1` rounding/intermediate precision metadata.
- Add currency-aware `Money` parsing, exact intermediates, single final boundary rounding, and currency-mismatch rejection.
- Add validated Gregorian calendar dates, `YYYY-MM` periods, UTC timestamps, local date/month boundary conversion from a supplied current offset, fixed clock/time providers, and rollback detection.
- Add typed UUID v4 identifiers for profiles and future records, rejecting noncanonical values.
- Add platform user-data path resolution, safe layout creation, structured path-free errors, resource identifier/filename validation, JSON resource path confinement, and acceptance of portable profiles outside the default profile directory.
- Reconcile the owner-approved password, calendar/time-zone, statement-column, and user-filesystem decisions in project documentation and memory without implementing encryption, storage, backups, themes, locales, or financial screens.
- Keep `src-tauri/src/lib.rs` Tauri `run()` behavior and the blank B0 frontend unchanged.

## Capabilities

### New Capabilities

- `domain-foundation`: Exact decimal/money/currency primitives, calendar and UTC/local time contracts, typed identifiers, user-data paths, and resource path safety.

## Non-Goals

- Profile encryption, password authentication, KDF calibration, and encrypted file persistence.
- Theme/localization catalog loading or rendering, graphical theme editor, and community directory implementation.
- Backup creation/retention, profile migration, statement/account/planning screens, market providers, AI providers, and release packaging.
- Any network request, real financial data, or Git publication action.

## Dependencies

- Existing B0 toolchain in `src-tauri/Cargo.toml`; direct dependencies `uuid` v4 and `time` local-offset are recorded in the lockfile with their transitive dependencies.
- Binding owner decisions reconciled in project/memory documents: calendar/time-zone policy, password policy (implementation deferred), statement six visible columns, and user filesystem/resource architecture.
- Later M1 changes (`add-currencies`, `add-profiles`, `add-profile-storage`, `add-backups`, `add-statement`, `add-personalization`) consume these primitives through typed boundaries.

## Impact

Adds Rust modules under `src-tauri/src/domain`, `src-tauri/src/filesystem`, and `src-tauri/src/platform`, direct dependency entries with lockfile updates, and documentation/spec updates. No Tauri commands, frontend behavior, storage files, or network integrations are added.
