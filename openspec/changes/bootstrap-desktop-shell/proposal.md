# Proposal: bootstrap-desktop-shell

## Why

CheapApp needs a tested, local-first desktop foundation before any personal budgeting capability can be implemented. The owner decision Q20 requires Windows and Linux support with Arch Linux and Ubuntu as priority targets. This change establishes the runnable B0 shell, its verification tools, and the proposed delta specification for that shell without authorizing M1 features.

## What Changes

- Establish a Tauri 2 desktop shell with one native window titled `CheapApp`, normal OS decorations, resize/minimize/restore/close behavior, and an intentionally blank neutral client area.
- Mount a React 19 root rendering exactly one empty `main[data-testid="cheapapp-blank-root"]` element under `#root`.
- Add reproducible local tooling: strict TypeScript, Vite loopback development server, Vitest/jsdom blank-root tests, ESLint, Rust format/check/Clippy commands, and project-local OpenSpec validation.
- Provide native smoke procedures and fail-closed Windows automation helpers that prove target and process ownership before interacting with a WebView2 page, distinguish normal exit from termination, isolate application data, and keep mode-specific evidence private.
- Record verification results per host for Windows, Arch Linux, and Ubuntu. Native checks not executed on a host remain explicitly not run or pending.

## Capabilities

### New Capabilities

- `desktop-shell`: Native B0 shell window, blank client rendering, root-mount regression tests, reproducible tooling, and per-target verification evidence.

## Non-Goals

- No M1 product capability, feature screen, profile creation, storage engine, network provider call, AI integration, or support banner is implemented.
- No OS installer, signing identity, release channel, or auto-update mechanism is delivered.
- Browser or DOM tests are not accepted as proof of native window behavior.
- Linux behavior is not inferred from Windows automation.

## Dependencies

- Owner decision Q20 binds the supported targets and their priority.
- The change is implemented at B0 but remains active and unarchived until review and archive synchronization are separately authorized.
- Native runtime prerequisites are Microsoft WebView2 on Windows and WebKitGTK 4.1 on Arch Linux and Ubuntu.

## Impact

Affected paths are `src/`, `src-tauri/`, `tests/`, `package.json`, `package-lock.json`, Vite/TypeScript/ESLint/Vitest configuration, and B0 project and memory documentation. No external service or user data is affected. The shell makes no network requests beyond local loopback development and verification endpoints.
