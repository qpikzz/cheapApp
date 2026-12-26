# Tasks: add-domain-foundation

## 1. Exact money and currency primitives

- [x] 1.1 Implement fixed-scale exact `Decimal` parsing, checked add/subtract/negation, overflow errors, and half-away-from-zero rounding with unit tests; verify with `cargo test --locked`.
- [x] 1.2 Implement ten supported currency codes, minor-unit metadata, extensible registry validation, and `currency-policy-v1` metadata with unit tests.
- [x] 1.3 Implement currency-aware `Money` parsing, exact intermediate construction, mismatch rejection, and single final boundary rounding; test RUB/JPY precision and aggregate rounding (`90.125 + 90.125` rounded once to `180.25` vs row sum `180.26`).
- [ ] 1.4 Integrate money/currency primitives with dated conversion facts and allocation contracts in `add-currencies` when that feature is implemented.

## 2. Calendar, time, and identifiers

- [x] 2.1 Implement validated Gregorian `CalendarDate`, `YearMonth`, UTC timestamps, local date/month boundary conversion from a supplied offset, and UTC display formatting with boundary tests.
- [x] 2.2 Implement injectable clock/local-time providers, fixed implementations, rollback detection, and OS system adapters; verify timezone-change, Dec-Jan, leap-year, invalid-offset, rollback, and unavailable-clock behavior.
- [x] 2.3 Implement typed canonical UUID v4 identifiers for profiles, accounts, categories, subcategories, statement rows, plans, and conversations with validation tests.
- [ ] 2.4 Wire calendar/time and rollback behavior into closed-month and backup consumers when those capabilities are implemented.

## 3. User filesystem and resource safety

- [x] 3.1 Implement Windows/Linux user-data path resolution, injected path construction, directory layout creation, non-sensitive `config.json` template preservation, and structured path-free filesystem errors with tests.
- [x] 3.2 Implement resource identifier/JSON filename validation, JSON resource path confinement, and external portable profile path acceptance with traversal and failure tests.
- [ ] 3.3 Integrate user-data paths and resource validation with Settings directory actions, theme/locale loading, and encrypted profile storage when those features are implemented.

## 4. Documentation and verification

- [x] 4.1 Reconcile approved password, calendar/time-zone, statement-column, and user-filesystem/resource decisions in project docs, memory, relevant change specs, and the new domain-foundation change.
- [x] 4.2 Run `cargo fmt --check`, `cargo check --locked`, `cargo clippy --all-targets --all-features --locked -- -D warnings`, and `cargo test --locked` with `--manifest-path src-tauri/Cargo.toml`; record actual outcomes.
- [x] 4.3 Run frontend typecheck, lint, tests, build, and OpenSpec strict validation; record actual outcomes without changing B0 behavior.
- [ ] 4.4 Rerun native smoke and per-target Windows/Linux checks when required after UI/storage integration; none is claimed by this increment.
