# CheapApp conventions

These conventions support consistent implementation and review. Standing agent rules live in [openspec/RULES.md](../RULES.md).

## Language and documentation

- All authored repository instructions, specifications, requirement headings, scenarios, tasks, design notes, configuration prose, memory, comments, test names, README, and changelog are in English.
- English documentation does not restrict future UI locales or international input.
- Preserve standard identifiers, product names, and machine-generated formats.
- Use repository-relative paths in tracked documentation. Never commit local absolute paths, machine names, credentials, or private data.
- Keep each rule in one authoritative place and link to it elsewhere. `openspec/RULES.md` owns agent behavior; `openspec/memory/decisions.md` owns durable decisions; each capability spec owns its calculations.

## Naming

- Capability slugs and change names use kebab-case: `add-<capability>` for proposed product changes, with capability spec paths under `specs/<capability>/spec.md`.
- Requirement titles are unique, short noun phrases with SHALL statements. Scenario titles state the observable situation.
- TypeScript uses strict types, clear domain vocabulary, and names that distinguish calendar dates from instants.
- Stable record IDs are UUIDs or equivalent opaque identifiers; category and subcategory labels are editable display values, never relationship keys.
- Engineering defaults are labeled as engineering defaults in decisions and documentation. Never attribute an engineering default to the owner.

## Dates and times

- Transactions use unambiguous complete calendar dates (`YYYY-MM-DD`).
- Plans and monthly closure use year-month keys (`YYYY-MM`).
- Events and audit timestamps use ISO 8601 timestamps with explicit UTC offsets.
- Separate calendar dates from instants. Time-zone boundary policy remains open in `known-issues.md` until decided for profiles.

## Money and quantities

- Store money as explicit decimal strings or currency-aware minor units at boundaries; never binary floating-point for authoritative amounts.
- Use currency-aware precision and explicit rounding. Do not repeatedly convert rounded display values.
- Display currency is a reversible view selection; base currency is immutable per profile; object-native currency is preserved.
- Rates carry source, effective date, nominal units, and manual-override status. Unavailable is distinct from zero.
- Currency precision follows engineering default `currency-policy-v1` (DEC-012): JPY-like zero-minor-digit currencies use 0 minor digits, other supported fiat uses 2, preserve source rate precision, compute with exact/rational or checked decimal arithmetic (at least 12 fractional intermediate digits), round final target amounts once half away from zero, and store the policy version with converted facts. Never use binary floating-point for authoritative money.
- Allocation uses the proposed deterministic rule: floor positive shares to minor units, assign leftover units by largest fractional remainder, and break ties by stable account ID.

## Dates in memory and progress

- Memory entries and progress logs use ISO dates (`YYYY-MM-DD`), with timestamps plus zone when an exact moment matters.
- Keep historical entries concise and dated. Replace the current handoff summary when pausing.

## Dependency direction and architecture

- Later product code follows a modular monolith: React presentation and input; typed application commands; pure Rust domain modules for money, calendar, projections, and validation; adapters for encrypted files, imports, exports, market providers, and model providers.
- Dependencies point toward domain contracts. Keep decrypted keys and authoritative data operations out of UI state. Route all mutations, including accepted AI proposals, through the same validation and persistence paths.
- Use narrow typed IPC, explicit errors, bounded payloads, and decimal strings at the JavaScript boundary.
- No mandatory server, hosted accounts, telemetry, cloud sync, local HTTP backend, or central API key.
- No SQL database is required for the portable encrypted JSON profile format. Never create dual mutable sources of financial truth.
- Apply DRY, KISS, and YAGNI pragmatically; avoid speculative abstractions. Evaluate and record dependencies before adoption.

## Testing and checks

- Place frontend tests under `tests/unit/` and native smoke instructions under `tests/native/`. Test names describe behavior in English.
- Tests are non-vacuous and cover normal, failure, and boundary paths. Never add empty tests solely to make a command pass.
- Use synthetic data only. Never put real financial data, secrets, profiles, or private logs in fixtures.
- Record actual commands and outcomes in the active change's `progress.md`. Distinguish discovered tests from meaningful coverage and planned scenarios from executed tests.
- State actual OS coverage and method. A browser or DOM test does not prove native window behavior, and an owner-reported manual observation does not prove automated, built-binary, offline, or other-target behavior.

## Verification and completion states

- Distinguish **planned**, **implemented**, **tested**, **blocked**, and **reviewed** states explicitly in memory, progress logs, traceability, and reports. Never merge them.
- Never treat a placeholder directory, metadata-only `.openspec.yaml`, empty template, or 1-line placeholder README as a completed spec, design, task list, or progress log.
- Never record unverified completion in memory or reports. Validate actual artifact counts against expected counts before claiming completion (for example project docs, memory docs, root docs, 9 populated change spec sets with 45 artifacts plus 8 placeholders, Q01–Q20, A01–A22, B01–B05).
- Report exact commands and outcomes; list checks not run with reasons. Planned scenarios are not executed tests.
- Apply the full verification and reporting integrity rules in [openspec/RULES.md](../RULES.md) section 7; this section summarizes them for documentation work.

## Versioning and changelog

- The application starts at version `0.1.0` with a documented development-only identifier until release identity is confirmed.
- Keep `package.json`, `src-tauri/Cargo.toml`, and `src-tauri/tauri.conf.json` versions aligned.
- `CHANGELOG.md` keeps an `Unreleased` section containing only actual changes. Do not invent releases.
- Commit application lockfiles (`package-lock.json`, `Cargo.lock`) and intentional fixtures. Ignore dependencies, build outputs, local profiles, backups, secrets, and sensitive exports.
