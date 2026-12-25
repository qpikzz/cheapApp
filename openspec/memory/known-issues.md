# CheapApp known issues and open questions

This file separates observed verification gaps or blockers from open product questions. Do not invent bugs. Update entries with concrete evidence and next checks.

## Observed verification gaps and blockers

| ID | Evidence | Impact | Affected environment | Next check | State |
|---|---|---|---|---|---|
| GAP-001 | B0 native verification can run only on the available Windows host; no Linux host is available in this session. A project owner-reported manual Windows blank-window observation was recorded on 2026-12-25. | Arch Linux and Ubuntu native build, WebKitGTK launch, and resize behavior are unverified. The manual Windows observation does not verify Linux or automated/built/offline behavior. | Arch Linux, Ubuntu | Run README prerequisites, `npm ci`, `npm run build`, blank-root test, `cargo check`, Clippy, `npm run tauri dev`, and built-binary smoke on each Linux target. | Pending Linux verification (blocked on host) |
| GAP-002 | The 8 remaining M1 change directories (`add-planning`, `add-budget-summary`, `add-market-data`, `add-dashboard`, `add-personalization`, `add-data-exchange`, `add-ai-assistant`, `add-support`) contain only `.openspec.yaml` and a placeholder `README.md`. `npm run validate:specs` reports 9 passed and 8 failed with "Change must have at least one delta. No deltas found." | Those 8 M1 capabilities are not yet specified; their acceptance examples lack requirement/scenario mappings and executed tests. | Repository documentation / OpenSpec validation | Author complete change artifacts and delta specs in later phases, then rerun strict validation and update `traceability.md`; treat populated-change failures as real blockers. | Pending later phases (open requirement) |
| GAP-003 | `bootstrap-desktop-shell` has all five required artifacts and passes strict validation, and the project owner reported manually launching on Windows and observing the expected blank window. Automated native launch/resize/close, built-binary smoke, and real offline launch evidence have not been run or recorded in `progress.md`. | B01–B04 remain specified with automated evidence unverified; Q20 evidence is partial (Windows unit/compile checks plus owner-reported manual blank-window observation only, Linux not run). | B0 documentation/native evidence | Run the hardened native harness on each available graphical host, stop Vite before the built check, record a real offline launch observation, and update `progress.md` with actual per-target outcomes. | Specified; owner-reported manual observation only; automated native verification pending |
| GAP-004 | `cargo test --manifest-path src-tauri/Cargo.toml` discovers zero Rust tests because B0 Rust code is only the shell entry point. | Rust shell compilation and Clippy pass, but there is no Rust unit test coverage to claim. | Windows/Linux B0 | Keep the distinction explicit in reports; add tests when real Rust domain logic exists in M1. | Expected for B0 |
| GAP-005 | Automated native dev shell, resize, close, and built-binary smoke checks have not been run. The hardened harness, its 22 synthetic fixture tests, and `tests/native/README.md` exist, but fixtures are not native launch evidence. The project owner reported a manual Windows launch observing the expected blank window on 2026-12-25. | B01–B04 automated native behavior and per-target results are unverified in the current evidence record; the owner-reported manual observation is limited to one manual Windows blank-window observation. | Windows, Arch Linux, Ubuntu | Execute `tests/native/README.md` on an interactive graphical host, keep evidence in a private temp location, and record passed/failed/not run with reasons in the B0 `progress.md`. | Pending automated native verification |
| GAP-006 | `gitleaks` and `rg` are unavailable on the available host. The repository security audit used local PowerShell/Git scans over tracked, untracked, and history content and inspected `CheapApp-review.zip` history; no secrets or private keys were found. | Absence of findings from limited local scans does not prove the repository or history is completely secure; no external upload was performed. | Repository security audit | Run an approved local secret scanner when available and keep human review of the outgoing set before commit/push; never claim complete security from this scan alone. | Coverage limitation recorded |
| GAP-007 | `CheapApp-review.zip` was removed from the current tree and is no longer tracked (`git ls-files` does not list it) after commit `ce53043`; it remains in Git history. Git commit metadata contains a personal author name/email. No secret values were found in the archive or metadata; Git history/author metadata are unchanged. | The archive and personal metadata may be undesirable in a public repository; removing them from history requires human approval and is not automatic remediation. | Repository publication / Git hygiene | Ask the owner whether to rewrite history to remove the archive and rotate metadata with explicit authorization; do not reproduce the personal email in docs. | Open recommendation (human decision needed) |

## Implementation-review items

These items are not observed defects; they are implementation obligations to review when M1a work is authorized.

| ID | Item | Owning change | Required review evidence |
|---|---|---|---|
| IR-001 | Backup ownership verification and safe retention behavior | `add-backups` | Prove which files/directories are owned by the profile's automatic backup process before creating, replacing, or pruning; verify new-copy verification before pruning, three-calendar-month automatic retention, preservation of older copies on failure, manual/unrelated file preservation, disabled/missing-folder behavior, and restore verification before replacing a current profile. No backup code or executed backup tests exist. |

## Observed defects

No open recorded application defects. The Phase 1 audit lint failure (15 `no-undef` errors in `tests/native-smoke.mjs`) was fixed by declaring Node globals in `eslint.config.js`; `npm run lint` rerun passed. Phase 3 documentation fixed a duplicated word in `openspec/changes/add-holdings/design.md`; no application source was changed. Update this section only with reproducible observations and include the failed command, error, and environment.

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
