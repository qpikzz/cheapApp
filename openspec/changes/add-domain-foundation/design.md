# Design: add-domain-foundation

## Approach

Implement pure Rust domain modules with no filesystem or network side effects, plus a small platform adapter layer for system time and paths that can be injected in tests. Keep authoritative money in `i128` fixed-scale decimals at 18 fractional digits, preserving exact intermediates and rounding only at the final currency boundary. Represent calendar dates and year-month periods separately from UTC instants, and convert instants to local dates/months only through a supplied current UTC offset.

## Ownership boundaries

- `domain::decimal` owns exact fixed-scale parsing, checked arithmetic, and half-away-from-zero rounding.
- `domain::currency` owns supported fiat codes, minor-unit precision, registry duplicate rejection, and `currency-policy-v1` metadata.
- `domain::money` owns currency-aware parsing precision, mismatch rejection, exact intermediates, and single boundary rounding; conversion formulas and allocation remain future `add-currencies` work.
- `domain::calendar` owns Gregorian date validation, `YYYY-MM`, UTC timestamps, local date/month boundary helpers, fixed clock/local providers, and rollback detection.
- `domain::ids` owns typed canonical UUID v4 identifiers independent of display names and filenames.
- `filesystem` owns environment-driven path resolution, layout creation, structured errors, resource name validation, and external portable profile path acceptance.
- `platform::time` adapts `std::time::SystemTime` and `time::UtcOffset::current_local_offset()` to the domain traits.

## Dependencies

- `uuid` 1.30.0 with feature `v4` provides OS-random UUID generation using existing locked `getrandom` transitive dependencies.
- `time` 0.3.55 with feature `local-offset` provides the current operating-system offset on Windows and Linux; enabling it adds `libc` and `num_threads` to the lockfile. Offsets are queried per call so timezone changes are observed without caching machine policy in profile data.
- Both dependencies are justified by replacing error-prone manual entropy/timezone code and must stay pinned in `src-tauri/Cargo.lock`. No `chrono`, database, encryption, or UI libraries are added.

## Error paths

- Decimal parse rejects empty, exponent, whitespace, malformed signs/dots, and more than 18 fractional digits; arithmetic returns `DecimalOverflow` rather than wrapping.
- Money parse rejects fractional digits beyond the currency minor units; operations return `CurrencyMismatch`; final rounding is explicit and single.
- Calendar parse rejects invalid Gregorian dates, out-of-range years/months, malformed separators, and invalid offsets. UTC conversion overflow yields an explicit error. System time/offset failures return `ClockUnavailable` without fabricating values.
- Filesystem resolution reports missing environment variables without inventing absolute home paths. Layout creation reports operation plus `std::io::ErrorKind` without exposing concrete user paths. Invalid config entries or conflicting layout entries return structured errors and preserve existing files. Resource validation rejects traversal, separators, uppercase IDs, controls, overlong names, reserved Windows device names, and non-JSON filenames.

## Approved policy reconciliation

- Calendar/time: automatic OS time zone, UTC technical timestamps, preserved `YYYY-MM-DD` financial dates, local month boundaries, rollback detection for closed months/backups. No time-zone value is stored in a profile.
- Password: 12–128 characters, no mandatory composition, strength indicator, offline common-password blocklist; KDF calibration remains open and no password code is implemented in this increment.
- Statement: six visible columns Type, Date, Category, Subcategory, Amount, Comment; currency selection inside Amount; optional account in row details.
- Filesystem/resources: platform data root with `profiles/`, `locales/`, `themes/`, `backups/`, `config.json`; declarative JSON resources; preserve custom resources; invalid resources fail safely; no executable/remote assets; profile-scoped active theme/language; global config has no financial or secret data; portable profiles can open outside the default directory; `community/` remains planned.

## Tests and verification

- Rust unit tests cover decimal parsing/arithmetic/overflow/rounding, currency metadata/registry, money precision/aggregate rounding, calendar leap/period/timezone/boundary/rollback behavior, ID canonicalization, path resolution/layout/preservation/failures, resource traversal rejection, and external portable paths. Tests use injected paths/temps and synthetic values only.
- Verification commands: `cargo fmt --check`, `cargo check --locked`, `cargo clippy --all-targets --all-features --locked -- -D warnings`, and `cargo test --locked` using `--manifest-path src-tauri/Cargo.toml`; frontend checks and OpenSpec strict validation verify no B0/spec regressions.
- Native smoke and Linux hosts are not run in this increment unless recorded in progress.

## Open items

- KDF calibration parameters and precise password-policy implementation remain open for `add-profile-storage` review before any v1 encrypted files exist.
- Full theme/locale schema validation, inheritance-cycle detection, resource loading, and Settings folder UI remain future `add-personalization` implementation.
- Actual backup/closed-month consumers of rollback detection and local month bounds remain future implementation.
