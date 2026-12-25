# CheapApp B0 native smoke procedure

This procedure verifies the real Tauri desktop shell on a graphical host. A DOM or browser test does not replace it. Use only the available graphical session and close every CheapApp process you start. Do not capture unrelated windows, desktop notifications, or personal data.

## Prerequisites

- Node.js 24.19.0 (or compatible Node LTS per `openspec/project/tech-stack.md`), npm 11.17.0.
- Rust stable 1.97.1 with the target MSVC toolchain on Windows or the WebKitGTK 4.1 development stack and build tools on Linux.
- Windows: Microsoft Visual C++ Build Tools and WebView2 Runtime. Linux Arch/Ubuntu: verify distribution packages with the official Tauri 2 prerequisites page before installing anything.
- Dependencies installed with `npm ci`.

## Dev shell check

1. From the repository root run `npm run tauri dev`.
2. Wait for one native window titled `CheapApp` with normal OS decorations, minimize, maximize, and close controls.
3. Inspect the client area: it is one plain neutral `#ececec` area with no text, controls, logos, links, loaders, scrollbars, or placeholder notices.
4. Resize the window, minimize it, and restore it. The neutral background must continue filling the client area with no scrollbars or feature UI.
5. Open the webview developer tools if available and confirm the document loaded and the React root mounted:
   - `document.querySelector('main[data-testid="cheapapp-blank-root"]')` returns a `main` element.
   - `document.querySelector('main[data-testid="cheapapp-blank-root"]').childNodes.length` is `0`.
   - No console errors, exceptions, or failed local asset requests appear.
6. Close the only window. The app exits normally, no hidden app process remains, and no profile or application data file is created.

## Built binary check

1. Build the binary with `npm run tauri build -- --no-bundle`.
2. Confirm Vite is not running and the network is disabled or unavailable.
3. Launch the built binary:
   - Windows debug path: `src-tauri/target/debug/cheapapp.exe` (release build uses `src-tauri/target/release/cheapapp.exe`).
   - Linux debug path: `src-tauri/target/debug/cheapapp` (release uses `src-tauri/target/release/cheapapp`).
4. Repeat the visual, resize, developer-tool DOM, and close checks from the dev section. Local assets must load without a development server or network connection.
5. Confirm from a process listing and the application data location that closing the window leaves no hidden process or created profile.
6. Optionally capture a screenshot of only the `CheapApp` window as evidence. Keep it in `tests/native/evidence/` or a local temporary directory; never include other windows.

## Windows WebView2 remote DOM assertion (optional)

Start the binary with a WebView2 remote debugging port when a scripted DOM assertion is needed:

```powershell
$env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS = "--remote-debugging-port=9222"
Start-Process ".\src-tauri\target\debug\cheapapp.exe"
```

Then query `http://127.0.0.1:9222/json` and evaluate the DOM checks in the matching page target. Clear the environment variable in the shell after closing the app. Only use the local debugging port during verification.

## Platform record

Record one row per target in the B0 `progress.md`: Windows, Arch Linux, and Ubuntu. State `passed`, `failed`, or `not run` with the reason. A host that was not available remains `pending` rather than passed.

| Target | Host | Dev shell | Built binary | Notes |
|---|---|---|---|---|
| Windows | Available Windows host | See B0 progress | See B0 progress | WebView2 and MSVC verified during bootstrap |
| Arch Linux | Not available during bootstrap | Not run | Not run | Pending Linux verification |
| Ubuntu | Not available during bootstrap | Not run | Not run | Pending Linux verification |
