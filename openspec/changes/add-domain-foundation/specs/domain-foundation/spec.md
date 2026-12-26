# Spec Delta: domain-foundation

## Purpose

Define executable M1a.1 foundation contracts for exact money, supported currencies, versioned precision policy, calendar/time-zone behavior, opaque UUID identifiers, and safe user-data filesystem paths so later CheapApp capabilities share deterministic non-networked primitives.

## ADDED Requirements

### Requirement: Exact fixed-scale decimal arithmetic

Authoritative decimal values SHALL use an exact fixed-scale representation with 18 fractional digits and MUST NOT use binary floating point. Parsing MUST reject empty, whitespace, exponent, malformed sign/dot, and over-precision input; checked add, subtract, and negation MUST report overflow explicitly instead of wrapping; rounding SHALL use half away from zero.

#### Scenario: Exact arithmetic preserves fractional values

- **WHEN** exact decimals `0.1` and `0.2` are added and `0.2` is later subtracted
- **THEN** the results are exactly `0.3` and `0.1` with no floating-point drift and each operation is checked

#### Scenario: Overflow and invalid decimal input fail explicitly

- **WHEN** a decimal exceeds the supported fixed-scale range or input contains an exponent or malformed syntax
- **THEN** the operation returns an explicit error, never wraps, panics, or stores a guessed value

### Requirement: Currency catalog and versioned precision policy

CheapApp SHALL expose RUB, USD, EUR, JPY, CNY, GBP, TRY, KZT, BYN, and AED with JPY using zero minor digits and all others using two, allow registry extension only with valid unique codes, and label `currency-policy-v1` as versioned engineering-default metadata with 12-digit minimum intermediate precision and half-away-from-zero rounding.

#### Scenario: Ten supported currencies expose precision metadata

- **WHEN** the currency catalog and built-in registry are queried
- **THEN** all ten supported codes are present, JPY reports zero minor digits, the other nine report two, and unsupported or duplicate codes are rejected

#### Scenario: Policy version and precision are explicit

- **WHEN** a consumer requests the active currency policy
- **THEN** it reports version `currency-policy-v1`, half-away-from-zero rounding, and at least 12 fractional intermediate digits

### Requirement: Currency-aware money and single final rounding

Money SHALL combine a validated currency with an exact decimal amount, reject fractional digits beyond the currency minor units on stored parse, permit exact intermediates and round them only once at the final monetary boundary, reject cross-currency arithmetic, and preserve exact values for aggregate calculations.

#### Scenario: Currency precision differs between RUB and JPY

- **WHEN** RUB input `150.75` and JPY input `150.75` are parsed
- **THEN** RUB is accepted with two minor digits while JPY rejects the fractional part, and an exact JPY intermediate `150.75` rounds once to `151`

#### Scenario: Aggregate rounding differs from summing rounded rows

- **WHEN** two exact RUB amounts of `90.125` are aggregated from an exact intermediate
- **THEN** a single final rounding yields `180.25`, while rounding each row first and summing yields `180.26`, and sums with a different currency fail with a currency-mismatch error

### Requirement: Calendar dates, UTC timestamps, and current timezone

Financial dates SHALL be validated Gregorian `YYYY-MM-DD` calendar values preserved independently from instants, periods MUST use `YYYY-MM` and cross December/January correctly, technical timestamps MUST be UTC, and local dates/month boundaries SHALL derive from the supplied current OS offset on each call without shifting stored financial dates.

#### Scenario: Timezone change alters local mapping but not stored dates

- **WHEN** the same UTC instant maps to local dates under two different valid offsets
- **THEN** local dates or months may differ across offsets while a previously stored `YYYY-MM-DD` financial date remains unchanged

#### Scenario: Local month boundaries and invalid calendar input

- **WHEN** local month boundaries for a period are computed at the supplied offset, or a leap-day/invalid date/offset is supplied
- **THEN** valid half-open UTC boundaries map back to the requested local month, and invalid dates or out-of-range offsets return explicit errors

### Requirement: Clock adapters and rollback detection

The system clock and current local offset SHALL be exposed through injectable providers that report unavailable system time or offset explicitly. A UTC rollback detector MUST report when an observed timestamp moves earlier than the high-water mark so closed-month and backup consumers can avoid accidental reopening or duplicate copies.

#### Scenario: Fixed clock and provider are deterministic

- **WHEN** an injected fixed clock is advanced and a fixed local offset within range is queried
- **THEN** the exact configured UTC timestamp and offset are returned without reading the host clock

#### Scenario: Backward clock movement is detected safely

- **WHEN** a later timestamp is observed first and an earlier timestamp is observed next
- **THEN** the detector reports the rollback with the previous high-water timestamp and does not lower its high-water mark

### Requirement: Typed opaque identifiers

Profiles, accounts, categories, subcategories, statement rows, plans, and conversations SHALL use typed UUID v4 identifiers that are independent from display names and filenames. Generation MUST produce canonical random UUIDs and parsing MUST reject noncanonical values.

#### Scenario: Generated identifiers round-trip canonically

- **WHEN** a typed identifier is generated and its lowercase hyphenated string is parsed
- **THEN** the parsed identifier equals the generated identifier and distinct generations do not collide in tests

#### Scenario: Display text and noncanonical UUID forms are rejected

- **WHEN** display names, file paths, uppercase UUIDs, braced UUIDs, or undashed UUID strings are supplied to typed identifier parsing
- **THEN** parsing returns an invalid-identifier error and does not use the input as an ID

### Requirement: User data path resolution

CheapApp SHALL resolve user data under `%APPDATA%/CheapApp/` on Windows and `$XDG_DATA_HOME/CheapApp/` on Linux, falling back to `~/.local/share/CheapApp/`. The resolved layout MUST expose `profiles/`, `locales/`, `themes/`, `backups/`, and `config.json` without creating files during path resolution.

#### Scenario: Platform paths resolve deterministically

- **WHEN** Windows APPDATA or Linux XDG_DATA_HOME/HOME values are supplied through an injected environment
- **THEN** the expected root and child layout are produced, including the Linux fallback when XDG is absent or empty, and missing variables return structured errors

### Requirement: Layout preservation and safe resource boundaries

Layout initialization MUST create missing entries with a non-sensitive `{}` config template while preserving existing config and custom resources. Failures MUST be structured without exposing paths. Resource identifiers and JSON filenames MUST reject traversal, separators, reserved names, and non-JSON names; resource paths MUST stay within their directory; portable profile paths outside the default profile directory SHALL be accepted.

#### Scenario: Layout initialization preserves existing data

- **WHEN** layout initialization runs over existing custom config content and custom theme resources
- **THEN** missing directories are created while existing config and resources remain byte-for-byte preserved, and conflicting non-file config entries fail explicitly

#### Scenario: Traversal and unsafe resource names are rejected

- **WHEN** resource identifiers or JSON filenames contain traversal, separators, reserved Windows names, uppercase identifiers, or non-JSON extensions
- **THEN** validation and resource path construction reject them with a structured unsafe-name error, while safe names stay inside the supplied directory
