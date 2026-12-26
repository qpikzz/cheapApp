# CheapApp B0 native smoke procedure

This procedure verifies the real Tauri desktop shell on a graphical host. A DOM test or synthetic helper fixture does not replace it. Use only the available graphical session and close every CheapApp process you start. Do not capture unrelated windows, desktop notifications, or personal data.

## Prerequisites

- Node.js 24.19.0 (or compatible Node LTS per `openspec/project/tech-stack.md`), npm 11.17.0.
- Rust stable 1.97.1 with the target MSVC toolchain on Windows or the WebKitGTK 4.1 development stack and build tools on Linux.
- Windows: Microsoft Visual C++ Build Tools and WebView2 Runtime. Linux Arch/Ubuntu: verify distribution packages with the official Tauri 2 prerequisites page before installing anything.
- Dependencies installed with `npm ci`.

## Automated harness scope

The harness under `tests/` is currently automated only for Windows WebView2. On other hosts follow the manual checks below rather than claiming the automated path ran.

- Each run selects an unused loopback debugging endpoint and rejects an occupied port or ambiguous/unrelated debugging page.
- Target selection requires the exact origin for the run mode (`http://127.0.0.1:1420` for dev, `http://tauri.localhost` for built), rechecks identity before interaction, and uses owned process/window guards.
- On Windows, the window guard enumerates all visible top-level windows for the owned PID and reports app, runtime-helper, unknown, pending-title, visible, and hidden counts with raw window diagnostics. It accepts exactly one `Tauri Window` titled `CheapApp`, separately classifies only the verified owned `Tao Thread Event Target` runtime helper (empty title, owner handle 0, 16×16, style `0x94000000`, extended style `0x080800A0`), and fails on unknown visible windows, duplicate helpers, duplicate apps, or changed titles/classes/PIDs/ownership. The selected app handle is revalidated before every resize, minimize, restore, or close action.
- Console failures include the failed resource URL, so network or asset failures are not reported as anonymous log entries.
- Outputs default to an OS temporary directory and mode-specific run folders. `--out` is refused if it resolves inside the repository; keep screenshots, logs, and reports private.
- The harness isolates app data/state directories and compares before/after state. npm's wrapper tool cache is redirected to a separate tooling directory inside the isolated root but outside the application-state snapshot, so wrapper logs and update checks are not misreported as CheapApp data. It refuses a running Vite server when checking the built mode.
- Exit assertions fail on nonzero status, signal, timeout, or spawn error. Where the development wrapper exit cannot be attributed as the native app's own exit, the report marks that assertion unverified instead of passed.
- Fixture tests for this policy run with `npm test`; they are not native launch evidence.

## Dev shell check

From the repository root with no existing CheapApp/Vite process running:

```sh
node tests/native-smoke.mjs --mode dev
```

The harness starts the development workflow, inspects the single owned `CheapApp` window, performs resize/minimize/restore actions through `tests/native-window.ps1`, captures DOM/console evidence, closes the only window, confirms owned processes are gone, and writes its report outside the repository. If manual observation is needed, also inspect one neutral `#ececec` client area with no visible text, controls, logos, links, loaders, scrollbars, or placeholder notices; verify normal OS decorations and that closing exits without creating a profile.

## Built binary check

1. Build the binary with `npm run tauri build -- --no-bundle`.
2. Stop Vite completely and confirm port `1420` is closed.
3. Run the harness from the repository root:

```sh
node tests/native-smoke.mjs --mode built
```

4. Confirm the report records the built mode, expected `http://tauri.localhost` origin, one owned window, successful normal exit, no remaining owned process, isolated state snapshots, and no Vite server running. The binary must open without the development server.
5. Optionally use `--exe <path>` only for a local build artifact and `--out <outside-repo-path>` for a private evidence directory. Never place screenshots, logs, or reports under the tracked repository.

## Real offline launch observation (manual)

Automated Windows checks do not establish true offline startup or Linux behavior. Record a separate manual observation:

1. Disconnect the host from the network or disable networking for the test session.
2. Launch the built binary directly (Windows: `src-tauri/target/release/cheapapp.exe`; Linux: `src-tauri/target/release/cheapapp`) without Vite.
3. Observe one `CheapApp` window with the same blank client area, resize it, close it, and confirm no hidden process remains.
4. Record the observer, host, date, method, outcome, and any limits in `openspec/changes/bootstrap-desktop-shell/progress.md`. If no human performs this check, mark it `not run`, not passed.

## Platform record

Record one row per target in the B0 `progress.md`: Windows, Arch Linux, and Ubuntu. State `passed`, `failed`, or `not run` with the reason and who observed any native UI. A host that was not available remains pending rather than passed. Windows automation does not count as Linux verification.

| Target | Host | Dev shell | Built binary | Real offline launch | Notes |
|---|---|---|---|---|---|
| Windows | Available Windows host (2026-12-26) | Passed automated (exit 0; windows/DOM/resize/minimize/restore/close, zero console errors, processes gone, port closed, isolated state unchanged; wrapper exit unverified by design) | Passed automated (Vite stopped; network available; offline not verified) | Not run | WebView2/MSVC host; both dev and built automated smoke passed after the approved Pocket favicon fix; fixtures pass; owner-reported manual blank-window observation remains separate; human visual review remains pending |
| Arch Linux | Not available during bootstrap | Not run | Not run | Not run | Pending Linux host |
| Ubuntu | Not available during bootstrap | Not run | Not run | Not run | Pending Linux host |
