# Design: bootstrap-desktop-shell

## Context

B0 is the only implementation authorized before the proposed M1 specifications are reviewed. It must prove that a real native desktop window can load a local React document while deliberately rendering no product UI. The existing Windows host is available; Arch Linux and Ubuntu hosts are not. The prior smoke script was rejected for unsafe target fallback, unverified exit handling, and shared evidence paths, so the native harness is part of this design rather than a documentation-only checklist.

## Goals / Non-Goals

**Goals:**

- One native Tauri 2 window titled `CheapApp` with normal OS decorations and a deliberately blank neutral client area.
- A mounted React root with one empty `main[data-testid="cheapapp-blank-root"]` and no starter content, remote assets, or network calls.
- Repeatable local checks that distinguish compile, DOM, and native evidence.
- Fail-closed native automation: isolated loopback debug port, exact origin match, unique owned process and visible top-level app window after excluding only the verified runtime helper signature, all-window diagnostics, identity and handle rechecks before actions, explicit exit status, and cleanup confirmation.
- Mode-separated evidence in a private location outside the repository, with isolated application data and before/after verification.

**Non-Goals:**

- No M1 schema, IPC command, encrypted profile, backup, feature UI, or provider transport.
- No automatic OS-level network disabling, unrelated-window capture, or claim that automated WebView2 inspection replaces human observation.
- No Linux native pass claim from a Windows-only automated path.

## Decisions

- **Stack**: Tauri 2 with Rust stable, React 19, strict TypeScript, Vite, and npm. Engineering default selected for B0 (DEC-006); supports the owner's Q20 targets.
- **Blank shell boundary**: `src/App.tsx` renders only the empty `main`; `src/main.tsx` fails loudly when `#root` is missing. CSS fills the viewport with the neutral `#ececec` background and hides overflow without adding feature UI. `index.html` declares the approved local Pocket SVG at `public/CheapApp-Pocket.svg` as the favicon so WebView2 does not probe a missing `/favicon.ico`; this is document metadata, not client-area content.
- **Window configuration**: `src-tauri/tauri.conf.json` declares one window labeled `main`, title `CheapApp`, default 1100×720, minimum 720×480, resizable, decorated, centered, minimizable, maximizable, closable, and local-only CSP.
- **Native smoke endpoint ownership**: each run selects an unused loopback debug port, aborts collisions, and passes `--remote-debugging-port` and `--remote-debugging-address=127.0.0.1` to WebView2. The wildcard `--remote-allow-origins=*` switch is removed. The harness accepts one page target whose parsed origin exactly equals `http://127.0.0.1:1420` for dev or `http://tauri.localhost` for built.
- **Process and window ownership**: dev ownership follows descendants of the spawned wrapper; built ownership is the spawned executable PID. The harness never chooses the first process by name. The PowerShell helper enumerates all visible top-level windows for that PID, reports raw window diagnostics, and requires exactly one `Tauri Window` titled `CheapApp` owned by that process. It classifies separately only the confirmed Windows WebView2/Tao runtime helper (`Tao Thread Event Target`, empty title, owner handle 0, 16×16, style `0x94000000`, extended style `0x080800A0`); arbitrary untitled, unknown, duplicate-app, or duplicate-helper windows fail. The selected app handle is revalidated with `IsWindow` and passed as `-ExpectedHandle` before each resize, minimize, restore, or close action; a changed or ambiguous handle fails.
- **Exit semantics**: built mode asserts a successful native exit and reports code and signal. Nonzero exit, signal termination, timeout, or spawn error fails. Dev mode asserts the wrapper's exit but marks the native app exit status unverified when it cannot be observed; it separately confirms the owned app process is gone.
- **Evidence separation**: default output root is under the OS temporary directory; output inside the repository is refused. Mode-specific directories and filenames keep consecutive dev and built reports, logs, and page-only screenshots. Screenshots use CDP page capture, not desktop capture.
- **Isolation**: the child receives isolated `APPDATA`, `LOCALAPPDATA`, XDG directories, `WEBVIEW2_USER_DATA_FOLDER`, and temporary directories. npm's wrapper cache is redirected to a separate private tooling directory inside the isolated root but outside the application-state snapshot, so wrapper logs and update checks are not attributed to CheapApp. Before/after snapshots of application-state directories must match, and real CheapApp application-data locations must not appear if they were absent before launch. Timed Android-style code paths are not involved.
- **Root-mount tests**: Vitest and jsdom verify one empty mounted main, absence of starter content and controls, distinct missing-mount and visible-child/text failures, and loud failure when `#root` is absent.
- **Manual limits**: the automated harness records an actual offline launch as unverified because it does not disable OS networking. A human must still observe the window on any claimed target, and Windows automation does not establish Arch Linux or Ubuntu behavior.

## Ownership Boundaries

- React and CSS own only rendering the blank shell.
- Tauri configuration and Rust entry points own native window creation and local asset loading.
- `tests/unit/blank-root.test.tsx` owns DOM regression discrimination.
- `tests/native-smoke-lib.mjs` owns pure target selection, owned app-window selection with the verified helper signature, exit classification, and output path rules; `tests/native-smoke.mjs` owns Windows launch orchestration, handle revalidation, console diagnostics, and cleanup; `tests/native-window.ps1` owns all-window enumeration, diagnostics, and handle-guarded window actions.
- `tests/native/README.md` owns the human procedure and target record; `progress.md` owns dated actual evidence.

## Error Paths and Verification

- Wrong origin, no matching target, multiple matching targets, occupied debug port, missing socket ownership, changed target identity, missing or duplicate app window, unknown visible window, duplicate runtime helper, changed app handle, or unobservable ownership abort before reloading, capturing, or acting on a window.
- Unsupported mode, output inside the repository, Vite still listening before a built check, nonzero native exit, signal termination, timeout, leftover owned process, or changed isolated state fails the harness.
- Fixture tests cover unrelated pages, misleading URL paths, two matches, occupied ports, expected single target, identity changes, ownership ambiguity, verified runtime helper classification, app-only with hidden IME windows, unknown/altered/duplicate helper rejection, duplicate app rejection, changed handle rejection, normal/nonzero/signal/timeout/spawn exits, dev unverified semantics, report persistence, and repository-output refusal.
- Available checks run on the current host are recorded in `progress.md`; unavailable hosts and manual offline/human-observation gaps remain explicit.

## Risks / Trade-offs

- Windows WebView2 CDP inspection is platform-specific; Arch Linux and Ubuntu need separate native procedures and hosts.
- Port selection has an inherent gap between probing and WebView2 binding; the harness aborts if the endpoint or target ownership cannot be proven and uses an isolated per-run port to reduce collision risk.
- Dev wrapper termination does not expose a reliable native exit code; the design does not fabricate one and reports native exit as unverified while still checking process disappearance.
- Page screenshots contain only local blank shell pixels, while logs and reports remain private and untracked; they must not be published without review.
- The runtime helper signature is tied to the current Windows WebView2/Tauri runtime; a future runtime change fails closed as an unknown visible window until the signature is reviewed and the fixture/test expectations are updated.
- Offline built behavior and visual appearance still require manual observation even if automated DOM and process checks pass.
