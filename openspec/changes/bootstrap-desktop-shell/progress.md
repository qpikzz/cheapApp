# Progress: bootstrap-desktop-shell

- **Change ID**: `bootstrap-desktop-shell`
- **Phase**: `in progress`
- **Timestamp**: `2026-12-26T19:53:21+05:00`
- **Objective**: Keep the B0 delta specification and native verification evidence honest; Phase 6 repaired the Windows window guard and recorded the resulting built-mode pass and dev-mode blocker.

## Last verified result

`npm run validate:specs` reported `✓ change/bootstrap-desktop-shell` and passed strict validation for this change on 2026-12-25. Native launch, resize, close, and built-binary checks have NOT been executed on any host. The B0 shell and tooling remain implemented, while the native evidence required by B01–B04 is pending.

## Work completed

- Authored `proposal.md`, `design.md`, `tasks.md`, and `specs/desktop-shell/spec.md` in English.
- Covered Q20 (supported target expectations bounded by real host evidence), B01–B05, and the review corrections R1–R3: owned loopback debugging endpoint, exact parsed origins, ambiguous-target rejection, process termination versus normal exit, mode-separated private evidence, single-window guard, isolated application state, and Vite-stopped built checks.
- Documented manual offline launch as a separate observation requirement, not an automated Windows result.
- Mapped unavailable Arch Linux and Ubuntu hosts and zero discovered Rust tests as gaps rather than passes.

## Files changed in this step

- `openspec/changes/bootstrap-desktop-shell/proposal.md`
- `openspec/changes/bootstrap-desktop-shell/design.md`
- `openspec/changes/bootstrap-desktop-shell/tasks.md`
- `openspec/changes/bootstrap-desktop-shell/specs/desktop-shell/spec.md`
- `openspec/changes/bootstrap-desktop-shell/progress.md` (this file)

Earlier harness work for this change is recorded in the session history and workspace: `tests/native-smoke-lib.mjs`, `tests/native-smoke.mjs`, `tests/native-window.ps1`, `tests/native-smoke-lib.d.mts`, `tests/unit/native-smoke.test.ts`, and `tsconfig.json`.

## Exact commands and outcomes

- At the Phase 3 authoring point, `npm run validate:specs` — passed for `bootstrap-desktop-shell`; overall command failed only for the then-13 placeholder changes. The current Phase 4 result is recorded below.
- Previously in this session: `npm run typecheck` passed; `npm run lint` passed; `npm test` passed (2 files, 28 tests); `node --check tests/native-smoke.mjs` and `node --check tests/native-smoke-lib.mjs` passed.

## Task IDs touched

Documentation tasks `5.1`–`5.3` are the only tasks addressed by this authoring pass; their checkboxes remain unchecked because host verification and final human review are still pending. Implementation/verification tasks `1.*`–`4.*` remain unchecked as recorded in `tasks.md`.

## Skipped checks and reasons

- Windows native dev and built smoke: not run in this authoring step; requires an interactive desktop session and explicit execution of the harness.
- Real offline launch: not observed; must be manually recorded by a human observer.
- Arch Linux and Ubuntu builds/launches: hosts unavailable (`GAP-001`, `GAP-005`).
- Rust `cargo test`: discovers zero tests; not Rust test coverage.
- `gitleaks` and `rg`: tools unavailable locally, so local PowerShell/Git scans were used for the repository security audit.

## Open risks and next action

The specification is validated, but B01–B04 remain unverified evidence obligations. Next: run the corrected native harness on Windows, record actual outcomes, stop Vite before the built check, record a real offline launch observation, and then satisfy repository documentation/memory reconciliation before requesting human review of a specific commit.

## Git and review state

Branch `main`, Phase 2 authoring base commit `5e0b165`. All edits were unstaged/untracked; no staging, committing, pushing, archiving, or M1 implementation was performed. Stop for human review before any Git action. Current Phase 4 state: `main` at `853ed67` tracking `origin/main`; Phase 4 edits are unstaged/untracked (see `openspec/memory/index.md`).

## Phase 3 verification update (historical)

- Ran per-change strict validation: `npm run openspec -- validate bootstrap-desktop-shell --type change --strict --no-interactive` — passed ("Change 'bootstrap-desktop-shell' is valid").
- At that verification point, global `npm run validate:specs` passed this change but overall reported 4 passed and 13 failed only for then-placeholder changes with "no deltas"; superseded by the Phase 4 result below.
- Reran `npm run build` — passed (strict typecheck + Vite production build; 16 modules transformed).
- Rechecked `npm run typecheck`, `npm run lint`, and `npm test` (2 files, 28 tests) — all passed.
- Rust checks: `cargo fmt --check`, `cargo check`, `cargo clippy -- -D warnings` passed; `cargo test` discovered zero tests (expected at B0), reported honestly.
- Native dev/built smoke and real offline launch remain NOT RUN as of this 10:08 verification point; no human had yet recorded a native window observation in this section. The later owner-reported manual observation is recorded below.

## Review and owner-reported manual observation (2026-12-25, Phase 3; attribution corrected in Phase 4)

- The Phase 2 documentation was examined by an independent AI review of a Phase 2 ZIP snapshot, not by a documented human review or a review bound to commit `ce53043`. No human sign-off or Git approval is evidenced; that review covers documentation only and does not verify implementation or native behavior.
- The project owner reported manually launching CheapApp on Windows and observing the expected blank window on 2026-12-25.
- This is **owner-reported manual observation only**. It is not an automated harness run, built-binary smoke, offline-network verification, resize/minimize/restore/close verification, DOM-mount re-inspection, or Linux evidence.
- Automated Windows native dev/built smoke, real offline launch observation, resize/close checks, Arch Linux, and Ubuntu checks remain NOT RUN in the repository evidence record. Preserve GAP-001, GAP-003, GAP-005, and the per-target verification requirements.
- The Phase 3 independent AI review examined the Phase 3 ZIP snapshot and assigned corrections R1–R6; it is not human sign-off or approval of any commit.

## Phase 4 review corrections and verification (2026-12-25)

- Corrected review attribution and current Git state in this log; the owner-reported manual Windows blank-window observation remains separate from automated native evidence and all B01–B04 native checks remain NOT RUN.
- Per-change strict validation: `npm run openspec -- validate bootstrap-desktop-shell --type change --strict --no-interactive` — passed ("Change 'bootstrap-desktop-shell' is valid").
- Global `npm run validate:specs` — this change passed; overall 13 passed, 4 failed only for the 4 remaining placeholder changes with "no deltas" (exit 1).
- Rechecked `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) — all passed; `cargo fmt --check`, `cargo check`, `cargo clippy -- -D warnings` passed and `cargo test` discovered zero tests.
- Static audit: 65 artifacts, 128 requirements, 272 scenarios; no missing artifacts or scenario coverage, no requirement body over 500 characters, no Cyrillic characters, and no broken local Markdown links.
- Branch `main` at `853ed67` tracking `origin/main` (equal); Phase 4 edits are unstaged/untracked, and nothing was staged, committed, pushed, archived, or implemented.
- Native dev/built smoke, real offline launch, resize/close, and Arch Linux/Ubuntu checks remain NOT RUN. All planned tasks remain unchecked; no product code was added.

## Phase 5 final verification (2026-12-26)

- Documentation-only reconciliation for this change is complete: all five required artifacts exist, R5.1 ownership and acceptance boundaries are recorded, and no M1 code, live provider call, native smoke, archive, or M1 implementation test was run.
- `npm run validate:specs` passed 17/17 (`Totals: 17 passed, 0 failed (17 items)`) across 85 required artifacts, 182 requirements, and 433 scenarios. Static audit found no missing artifacts or scenario coverage, no requirement body over 500 characters (maximum 497), no Cyrillic authored documentation, and no broken local Markdown links.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) passed; `cargo fmt --check`, `cargo check`, and `cargo clippy -- -D warnings` passed; `cargo test` discovered 0 tests, expected for the B0 shell. These are existing B0/tooling checks, not M1 implementation tests.
- Automated native B01–B04 smoke, real offline launch, resize/close, and Arch Linux/Ubuntu checks remain NOT RUN; the owner-reported manual Windows blank-window observation remains separate. All implementation tasks remain unchecked; human review is required before any Git action.

## Phase 6 B0 native harness repair and verification (2026-12-26)

### Trigger, root cause, and repair

- Applied the local review assignment in `openspec/CheapApp-Phase6-Review.md` (an ignored local reference, not a tracked artifact). Scope remained B0 test code and directly related documentation; no M1 or product code was added.
- Root cause probe on Windows 10.0.26300 x64 confirmed both built and dev modes exposed one `Tauri Window` titled `CheapApp` plus an owned `Tao Thread Event Target` helper: empty title, `ownerHandle 0`, 16×16, style `0x94000000`, extended style `0x080800A0`, visible. Hidden owned `Default IME` and `MSCTFIME UI` windows were also present. The old guard counted all visible top-level windows, so it rejected a valid run with `found 2`.
- Repaired harness behavior:
  - `tests/native-smoke-lib.mjs` now exposes `selectOwnedAppWindow(rawWindows, expectedPid, expectedHandle)` with exact app and runtime-helper signatures, unknown/pending-title/missing/duplicate rejection, changed-handle rejection, and full diagnostics counts plus raw windows.
  - `tests/native-window.ps1` now enumerates all top-level windows, adds class/style/exStyle/IsWindow/GetWindow diagnostics, mirrors the same narrow classification, and requires the expected owned app handle before resize, minimize, restore, or close. It never falls back to the first window.
  - `tests/native-smoke.mjs` revalidates the selected handle before each window action and close, retries only transient no-app/title-pending states, fails closed on unknown/ambiguous windows, and includes failed resource URLs in console error output.
  - `tests/unit/native-smoke.test.ts` added 8 fixtures (runtime helper plus hidden IME windows, app-only, helper-only, altered/duplicate helper, duplicate app, wrong PID/title/pending title, stable/changed handle). Native fixture count is now 30; total Vitest count is 36 with 6 blank-root tests.

### Before-fix reproduction

- `npm run typecheck`, `npm run lint`, `npm test` (28 tests), `npm run build`, and `npm run validate:specs` (17/17) passed before edits.
- Built reproduction: `node tests/native-smoke.mjs --mode built --out $env:TEMP\cheapapp-phase6-before-built` exited 1 with `Expected exactly one visible top-level window for process 19900, found 2.`
- Dev reproduction: `node tests/native-smoke.mjs --mode dev --out $env:TEMP\cheapapp-phase6-before-dev` exited 1 with the same error for process 13328. No CheapApp process or port 1420 listener remained after either failed run.

### After-fix verification

- `npm run typecheck` — passed.
- `npm run lint` — passed (`eslint . --max-warnings 0`).
- `npm test` — passed: 2 files, 36 tests (6 blank-root + 30 native-smoke fixtures).
- `npm run build` — passed: strict typecheck plus Vite production build (16 modules transformed).
- `npm run validate:specs` — passed: `Totals: 17 passed, 0 failed (17 items)`.
- `cargo fmt --manifest-path src-tauri/Cargo.toml --check` — passed.
- `cargo check --manifest-path src-tauri/Cargo.toml --locked` — passed.
- `cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets --all-features --locked -- -D warnings` — passed.
- `cargo test --manifest-path src-tauri/Cargo.toml --locked` — 0 tests discovered/0 passed (expected for the B0 shell entry point; not Rust test coverage).
- `npm run tauri build -- --no-bundle` — passed on 2026-12-26 and built a fresh `src-tauri/target/release/cheapapp.exe`.
- `node tests/native-smoke.mjs --mode built --out $env:TEMP\cheapapp-phase6-after-built2` — passed (exit 0). Report: mode `built`, origin `http://tauri.localhost`, one owned `Tauri Window` titled `CheapApp` (handle 7669680), 4 top-level windows (2 visible/2 hidden; app 1, helper 1, unknown 0, pending-title 0), initial viewport 1100×720, resized viewport 884×611, minimize/restore retained the same handle, blank DOM mount, zero console errors/warnings, normal exit code 0/no signal, `nativeProcessExited: true`, `remainingOwnedProcesses: []`, `viteStoppedBeforeLaunch: true`, `isolatedTest.appStateUnchanged: true`, `realAppDataUnchanged: true`, and `offlineLaunch.verified: false` with the manual-check reason.
- `node tests/native-smoke.mjs --mode dev --out $env:TEMP\cheapapp-phase6-after-dev2` — failed (exit 1) after window selection, DOM mount, resize, minimize, restore, and handle revalidation: `Console errors detected during dev shell run: two log.network errors: Failed to load resource: the server responded with a status of 404 (Not Found) (http://127.0.0.1:1420/favicon.ico).` Dev close/exit was not reached. No leftover CheapApp process or port 1420 listener remained.
- The dev `/favicon.ico` 404 is a real open blocker (GAP-008). No product-code fix or console-filtering workaround was applied because Phase 6 scope authorized test code and directly related documentation only; `index.html` is unchanged.

### Documentation reconciliation and static audit

- Reconciled B0 progress/tasks/design/spec, `tests/native/README.md`, memory index/decisions/lessons/known issues, roadmap, traceability, tech-stack, design-system, root README, and CHANGELOG. Corrected roadmap Support placement wording (Home actions horizontal beside Share; Planning heading and stacked actions in its adjacent slot), recorded `136px` as the proposed responsive hidden-Support standalone Share default, and labeled the ignored external master specification as unavailable in a clone.
- Static audit after reconciliation: 124 Markdown files; 17 populated changes; 85 required artifacts; 182 requirements; 433 scenarios; maximum requirement body 497 characters; no missing artifact/scenario; no malformed task lines; no Cyrillic characters; no broken local Markdown links. Task counts after checking `5.1`–`5.3`: 15 checked and 390 unchecked (all M1 implementation tasks remain unchecked).
- Phase 6 changed these unstaged files: `tests/native-smoke-lib.mjs`, `tests/native-smoke-lib.d.mts`, `tests/native-smoke.mjs`, `tests/native-window.ps1`, `tests/unit/native-smoke.test.ts`, `tests/native/README.md`, `openspec/changes/bootstrap-desktop-shell/{design.md,specs/desktop-shell/spec.md,tasks.md,progress.md}`, `openspec/memory/{index.md,decisions.md,lessons.md,known-issues.md}`, `openspec/project/{roadmap.md,traceability.md,tech-stack.md,design-system.md,architecture.md}`, `README.md`, and `CHANGELOG.md`.

### Tasks touched, skipped checks, and next action

- Task evidence updated for `3.2` and `3.5`; `5.1`–`5.3` checked after the inspection/validation/reconciliation above. `4.1`–`4.5` and `5.4` remain unchecked because Windows dev close/exit, real offline launch, Linux hosts, and human review are still pending.
- Skipped/unavailable: real offline launch (requires manual network disable/human observation), Arch Linux and Ubuntu native checks (hosts unavailable), human visual review of minimize/restore, and actual Rust unit tests (none exist). Owner-reported manual Windows blank-window observation remains separate and unchanged.
- Git and review state: branch `main` at `56957c1` tracking `origin/main`; all Phase 6 harness and documentation edits are unstaged, nothing was staged, committed, pushed, archived, or published. Stop for human review of the Phase 6 diff/report and a decision on whether a B0 shell favicon/metadata fix is authorized.
