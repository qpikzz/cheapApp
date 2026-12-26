# Tasks: bootstrap-desktop-shell

## 1. Implement the native blank shell

- [x] 1.1 Configure one Tauri 2 window titled `CheapApp` with normal decorations, resize, minimize, restore, and close behavior in `src-tauri/tauri.conf.json`. Verified by shell configuration inspection and Rust compile checks recorded in B0 progress.
- [x] 1.2 Configure local-only assets and strict CSP so the built binary loads `dist` without a development server or network dependency. Verified by production frontend build and Tauri build configuration review.
- [x] 1.3 Render one empty `main[data-testid="cheapapp-blank-root"]` under a mounted `#root` with a neutral full-viewport background and no feature UI or remote assets. Verified by source inspection and blank-root tests.
- [x] 1.4 Keep the Rust entry point minimal and compile it against the pinned `src-tauri/Cargo.lock`. Verified by `cargo fmt --check`, `cargo check`, and Clippy in B0 progress; zero discovered Rust tests is recorded honestly.

## 2. Provide reproducible tooling and DOM regression tests

- [x] 2.1 Pin frontend dependencies in `package-lock.json` and expose `dev`, `build`, `typecheck`, `test`, `test:watch`, `lint`, `tauri`, `openspec`, and `validate:specs` scripts. Verified by `npm ci` clean setup evidence or lockfile-backed checks and command outcomes in B0 progress.
- [x] 2.2 Implement jsdom blank-root tests that distinguish intentional blankness from missing mount, visible child, visible text, controls, and missing `#root`. Verified by `npm test`; exact test counts are recorded in B0 progress.
- [x] 2.3 Keep TypeScript strict, ESLint zero-warning, and Vite loopback-only configuration passing. Verified by `npm run typecheck`, `npm run lint`, and `npm run build`.

## 3. Harden the native smoke harness

- [x] 3.1 Select an unused loopback debug port per run, abort collisions, match only the exact parsed origin for the selected mode, reject no-match and ambiguous targets without interaction, and remove the wildcard origin switch. Verified by fixture tests in `npm test`.
- [x] 3.2 Establish process ownership from the spawned test process or its descendants, require exactly one visible top-level `CheapApp` app window, exclude only the verified owned Windows WebView2/Tao runtime helper signature, fail on unknown or duplicate windows, never select the first process by name, and revalidate target identity and the selected window handle before window actions, reload, and captures. Verified by `npm test` fixture tests (36 total) and helper inspection.
- [x] 3.3 Assert successful built native exit and report code/signal, fail nonzero/signal/timeout/spawn errors, mark unobservable dev native exit as unverified while checking wrapper exit and owned-process cleanup, and verify mode-separated private evidence paths. Verified by fixture tests in `npm test`.
- [x] 3.4 Isolate application-data and temporary locations, keep npm wrapper tooling cache outside the monitored application-state snapshot, compare before/after state, stop Vite before built checks, refuse evidence paths inside the repository, and avoid capturing unrelated windows or files. Verified by fixture tests, harness inspection, and Windows dev/built evidence.
- [x] 3.5 Update the native smoke procedure and test assertions, including all-window diagnostics, verified helper classification, handle revalidation, console error resource URLs, and isolated npm tooling cache handling. Verified by inspection, `npm test` fixture tests, and Windows dev/built evidence in `progress.md`; real host/manual obligations remain tracked below.

## 4. Verify on each target host

- [x] 4.1 Run the documented `npm run tauri dev` shell check on Windows and record the actual result, exit behavior, process cleanup, and observation limits in `progress.md`. Verified by the 2026-12-26 Windows dev-mode harness run (exit 0, zero console errors, window/DOM/resize/minimize/restore/close, processes gone, port closed, isolated state unchanged; wrapper exit status unverified by design).
- [ ] 4.2 Run the built Windows binary check with Vite stopped and network unavailable; record the real offline launch and window observation in `progress.md`.
- [ ] 4.3 Run the native dev and built checks on Arch Linux and record the actual result or explicit not-run status in `progress.md`.
- [ ] 4.4 Run the native dev and built checks on Ubuntu and record the actual result or explicit not-run status in `progress.md`.
- [ ] 4.5 Obtain human review of the native window and update B0 evidence claims only for actually observed hosts.

## 5. Validate and document this change

- [x] 5.1 Inspect all five authored change artifacts for English-only content, links, task syntax, and alignment with `progress.md`; record the inspection in `progress.md`.
- [x] 5.2 Run strict OpenSpec validation for `bootstrap-desktop-shell` and then the global validation command; record exact outcomes and any failures in `progress.md`.
- [x] 5.3 Update traceability, memory, roadmap, project docs, and root status documents so counts and evidence claims match the repository.
- [ ] 5.4 Stop for human review without staging, committing, pushing, archiving, or implementing M1 features.
