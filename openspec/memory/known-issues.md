# CheapApp known issues and open questions

This file separates observed verification gaps or blockers from open product questions. Do not invent bugs. Update entries with concrete evidence and next checks.

## Observed verification gaps and blockers

| ID | Evidence | Impact | Affected environment | Next check | State |
|---|---|---|---|---|---|
| GAP-001 | B0 native verification can run only on the available Windows host; no Linux host is available in this session. | Arch Linux and Ubuntu native build, WebKitGTK launch, and resize behavior are unverified. | Arch Linux, Ubuntu | Run README prerequisites, `npm ci`, `npm run build`, blank-root test, `cargo check`, Clippy, `npm run tauri dev`, and built-binary smoke on each Linux target. | Pending Linux verification (blocked on host) |
| GAP-002 | The 13 remaining M1 change directories (all except `add-profiles`, `add-profile-storage`, `add-backups`, and B0) contain only `.openspec.yaml` and a placeholder `README.md`. `npm run validate:specs` reports 4 passed and 13 failed with "Change must have at least one delta. No deltas found." | Those 13 M1 capabilities are not yet specified; their acceptance examples lack requirement/scenario mappings and executed tests. | Repository documentation / OpenSpec validation | Author complete change artifacts and delta specs in later phases, then rerun strict validation and update `traceability.md`; treat populated-change failures as real blockers. | Pending later phases (open requirement) |
| GAP-003 | `bootstrap-desktop-shell` now has all five required artifacts and passes strict validation, but native launch/resize/close and built-binary evidence has not been run or recorded in its `progress.md`; real offline launch is also unobserved. | B01–B04 remain specified but not verified; Q20 evidence is partial (Windows unit/compile checks only, Linux not run). | B0 documentation/native evidence | Run the hardened native harness on each available graphical host, stop Vite before the built check, record a real offline launch observation, and update `progress.md` with actual per-target outcomes. | Specified; native verification pending |
| GAP-004 | `cargo test --manifest-path src-tauri/Cargo.toml` discovers zero Rust tests because B0 Rust code is only the shell entry point. | Rust shell compilation and Clippy pass, but there is no Rust unit test coverage to claim. | Windows/Linux B0 | Keep the distinction explicit in reports; add tests when real Rust domain logic exists in M1. | Expected for B0 |
| GAP-005 | Native dev shell, resize, close, and built-binary smoke checks were not run during the Phase 1 or Phase 2 authoring work. The hardened harness, its 22 synthetic fixture tests, and `tests/native/README.md` exist, but fixtures are not native launch evidence. | B01–B04 native behavior and per-target results are unverified in the current evidence record. | Windows, Arch Linux, Ubuntu | Execute `tests/native/README.md` on an interactive graphical host, keep evidence in a private temp location, and record passed/failed/not run with reasons in the B0 `progress.md`. | Pending native verification |
| GAP-006 | `gitleaks` and `rg` are unavailable on the available host. The repository security audit used local PowerShell/Git scans over tracked, untracked, and history content and inspected `CheapApp-review.zip`; no secrets or private keys were found. | Absence of findings from limited local scans does not prove the repository or history is completely secure; no external upload was performed. | Repository security audit | Run an approved local secret scanner when available and keep human review of the outgoing set before commit/push; never claim complete security from this scan alone. | Coverage limitation recorded |
| GAP-007 | `CheapApp-review.zip` remains tracked, and Git commit metadata contains a personal author name/email. No secret values were found in either; Git history is unchanged. | Tracking a binary review artifact and personal metadata may be undesirable in a public repository; removing them from history requires human approval and is not automatic remediation. | Repository publication / Git hygiene | Ask the owner whether to untrack the archive (and optionally rewrite history and rotate metadata) with explicit authorization; do not reproduce the personal email in docs. | Open recommendation (human decision needed) |

## Observed defects

None open recorded at the Phase 1 handoff. The audit lint failure (15 `no-undef` errors in `tests/native-smoke.mjs`) was fixed by declaring Node globals in `eslint.config.js`; `npm run lint` rerun passed. Update this section only with reproducible observations and include the failed command, error, and environment.

## Open product questions

Track unresolved product policy separately from defects. The master specification lists these open decisions; none blocks the B0 blank shell. All are unresolved (not silently decided).

| ID | Open question | Affected milestone | Current recommendation | Verification owner |
|---|---|---|---|---|
| OQ-001 | Open-source license | Pre-release | Choose before publishing source publicly | Owner |
| OQ-002 | Release identity and signing | M1e release | Decide publisher identity and signing credentials outside the repository | Owner |
| OQ-003 | UI locales | M1e | Keep English repository docs; add UI localization only after product copy stabilizes | Owner |
| OQ-004 | Profile calendar and time-zone policy | M1a | Store calendar dates separately from instants; define profile time zone before close-boundary implementation | Engineering + owner |
| OQ-005 | Password policy and KDF calibration | M1a | Reconcile early 8–64 plus digit/symbol vs later longer-password recommendation; measure Argon2id costs on supported hardware and choose one policy before v1 files exist | Engineering + security review |
| OQ-006 | Precise encryption format review | M1a | Validate the documented v1 container with interoperability fixtures and specialist review | Engineering + security review |
| OQ-007 | Optional financial-band semantics | Post-MVP unless confirmed | Keep wealth bands separate from transaction categories and do not price or target users with them | Owner |
| OQ-008 | Backup location portability | M1a | Store a device path preference and revalidate after transfer; never copy machine secrets | Engineering |
| OQ-009 | Quote-provider legal terms and coverage | M1d | Confirm redistribution, derived-data, and regional access terms before enabling each provider | Owner + engineering |
| OQ-010 | Crypto asset roster and identities | M1d | Keep the discrepancy between early candidates and the proposed roster visible; verify token network and provider IDs before enabling | Owner + engineering |
| OQ-011 | Bond valuation conventions | M1d | Specify nominal value, accrued interest, and percent-of-face quotations before enabling bond calculations | Engineering |
| OQ-012 | Edit and undo limits | M1b | Set a bounded session undo stack after measuring table workload; never imply infinite history | Engineering |
| OQ-013 | Chat retention and key storage | M1e | Document retention and credential storage design for review before releasing any provider integration | Engineering + owner |
| OQ-014 | First supported AI models and endpoints | M1e | Publish tested local endpoint compatibility and optional provider setup requirements before release | Engineering |
| OQ-015 | Donation destination and provider | M1e | Decide before enabling support banners; never invent a payment URL | Owner |
