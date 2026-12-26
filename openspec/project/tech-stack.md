# CheapApp technical baseline and stack

This document records the actual B0 toolchain, commands, reasons, platform differences, alternatives, toolchain prerequisites, and deferred dependencies. It describes the implemented blank shell plus the implemented M1a.1 pure Rust domain/filesystem foundation and the documented later engineering direction. M1 product features are not implemented.

## 1. Current repository state

- **B0 desktop shell**: implemented and buildable (Tauri 2 + Rust + React + strict TypeScript + Vite + npm).
- **M1a.1 domain/filesystem foundation**: implemented in `src-tauri/src/{domain,filesystem,platform}` with 39 passing Rust unit tests; no Tauri commands or UI wiring added.
- **Phase 1 documentation**: present (this document and related project/memory documents).
- **OpenSpec change specifications**: all 18 changes (`bootstrap-desktop-shell`, `add-domain-foundation`, `add-profiles`, `add-profile-storage`, `add-backups`, `add-categories`, `add-statement`, `add-accounts`, `add-currencies`, `add-holdings`, `add-planning`, `add-budget-summary`, `add-market-data`, `add-dashboard`, `add-personalization`, `add-data-exchange`, `add-ai-assistant`, `add-support`) have complete artifacts and strict-validated proposal deltas (90 required artifacts, 196 requirements, 460 scenarios). No placeholder change remains; validation passing does not imply implementation.
- **M1 product capabilities beyond the foundation**: documented as planned only; no product UI, encryption/storage, backup, provider, or feature dependencies are installed and no product feature code exists. M1a.1 added only Rust `uuid = 1.30.0` (`v4`) and `time = 0.3.55` (`local-offset`); the lockfile also records transitive `num_threads`/`libc`.

## 2. Actual B0 versions and tested host

Recorded on the available bootstrap host on 2026-12-25:

| Component | Version / value | Source |
|---|---|---|
| Operating system | Windows 10.0.26300, x64 | Host probe |
| Node.js | `v24.19.0` | `node --version` |
| npm | `11.17.0` | `npm --version` |
| Rust | `1.97.1 (8bab26f4f 2026-07-14)` | `rustc --version` |
| Cargo | `1.97.1 (c980f4866 2026-06-30)` | `cargo --version` |
| Tauri CLI | `2.13.1` | `npx tauri --version` (project-local `@tauri-apps/cli`) |
| Tauri crate | `2.13.1` | `src-tauri/Cargo.lock` |
| OpenSpec CLI | `2.4.2` | project-local `@fission-ai/openspec`, `openspec --version` |
| React / React DOM | `19.3.1` | installed `npm ls --depth=0` |
| Vite | `8.4.6` | installed |
| TypeScript | `6.0.3` | installed |
| Vitest | `5.1.2` | installed |
| jsdom | `31.3.0` | installed |
| ESLint | `10.17.0` | installed |
| `@eslint/js` | `10.0.1` | installed |
| `typescript-eslint` | `8.77.0` | installed |
| `eslint-plugin-react-hooks` | `7.1.1` | installed |
| `eslint-plugin-react-refresh` | `0.5.8` | installed |
| `globals` | `17.15.1` | installed |
| `@vitejs/plugin-react` | `6.4.0` | installed |
| `@types/node` | `26.6.12` | installed |
| `@types/react` | `19.3.4` | installed |
| `@types/react-dom` | `19.3.0` | installed |

Manifest ranges in `package.json` are caret/tilde ranges for ordinary dependencies and exact for `@fission-ai/openspec` (`2.4.2`). `package-lock.json` and `src-tauri/Cargo.lock` pin resolved versions. Application version is `0.1.0` in `package.json`, `src-tauri/Cargo.toml`, and `src-tauri/tauri.conf.json`; the development-only identifier is `dev.cheapapp.desktop`.

### Observed verification results on the B0 host

The following actual results were observed on the B0 host (Phase 1–Phase 7 B0 verification on 2026-12-25/26):

| Command | Result | Notes |
|---|---|---|
| `npm run typecheck` | Passed (exit 0) | Strict TypeScript checks for app and tooling configs; rerun after Phase 7 edits |
| `npm test` | Passed (2 files, 36 tests) | Vitest + jsdom blank-root suite (6) plus native smoke helper fixtures (30); rerun after Phase 7 edits |
| `npm run build` | Passed (exit 0) | Strict typecheck + Vite production build; `dist/CheapApp-Pocket.svg` copied and favicon link preserved; rerun in Phase 7 |
| `npm run tauri build -- --no-bundle` | Passed (exit 0) | Fresh Windows release binary built on 2026-12-26 in Phase 7 (3m 41s) |
| `cargo fmt --manifest-path src-tauri/Cargo.toml --check` | Passed (exit 0) | Rust formatting |
| `cargo check --manifest-path src-tauri/Cargo.toml` | Passed (exit 0) | Rust shell compiles |
| `cargo clippy --manifest-path src-tauri/Cargo.toml -- -D warnings` | Passed (exit 0) | No warnings in shell |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked` | Passed on 2026-12-26 (39 passed, 0 failed) | M1a.1 pure Rust domain/filesystem/platform tests; previously zero tests at B0 |
| M1a.1 Rust checks (2026-12-26) | Passed | `cargo fmt --check`, `cargo check --locked`, `cargo clippy --all-targets --all-features --locked -- -D warnings`, and `cargo test --locked` (39 passed) |
| M1a.1 frontend checks (2026-12-26) | Passed | `npm run typecheck`, `npm run lint`, `npm test` (2 files, 36 tests), and `npm run build` unchanged |
| `npm run validate:specs` | 18 passed, 0 failed | Strict validation passes for all 18 populated changes (90 required artifacts, 196 requirements, 460 scenarios); no placeholder remains |
| Owner-reported manual launch | Reported observed on Windows | Project owner reported manually launching and observing the expected blank window; not automated native/built/offline/resize/close/Linux evidence |
| Windows built native smoke | Passed automated (exit 0) on 2026-12-26 | Fresh release binary rebuilt in Phase 7 with approved local favicon; Vite stopped; network available; one owned app window plus one verified runtime helper, DOM mount, resize/minimize/restore, close, normal exit 0, no leftover owned process, isolated state unchanged, zero console errors; real offline launch not verified |
| Windows dev native smoke | Passed automated (exit 0) on 2026-12-26 | After approved favicon metadata fix and npm tool-cache isolation: window guard/DOM/resize/minimize/restore/close, zero console errors, processes gone, dev server closed, isolated state unchanged; dev wrapper exit marked unverified by design |

Native window launch, resize, close, and built-binary smoke verification are documented as a procedure under `tests/native/README.md`. Windows built-mode and dev-mode automated smoke passed with network available and zero console errors; real offline startup, human visual review, Linux builds/launches, and the owner's reported manual observation remain separate evidence. Arch Linux and Ubuntu hosts are unavailable. DOM tests and synthetic fixtures do not prove native window behavior by themselves.

## 3. Why this stack (B0 engineering defaults)

- **Tauri 2**: provides a native desktop window with the OS webview, keeps a narrow Rust boundary for future money, file, encryption, and validation logic, and supports Windows and Linux targets without a bundling server.
- **Rust stable**: suitable for pure domain modules (money, calendar, projections, validation) and portable file handling; Cargo lockfile gives reproducible native resolution.
- **React + strict TypeScript**: supports a keyboard-heavy desktop interface and typed view contracts. Strict compiler flags (including `strict`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`, `noPropertyAccessFromIndexSignature`, `forceConsistentCasingInFileNames`) are enabled in `tsconfig.json`.
- **Vite**: fast local development and static production assets aligned with Tauri `devUrl`/`frontendDist`; loopback `127.0.0.1:1420` with strict port prevents accidental external binding.
- **npm**: owner has basic JavaScript familiarity; lockfile is committed; no global installs required.
- **Vitest + jsdom**: executable non-vacuous blank-root tests without adding a browser runtime.
- **Local OpenSpec CLI**: project-local pinned tooling; the application never depends on OpenSpec at runtime.

These choices are engineering defaults labeled in [memory/decisions.md](../memory/decisions.md) (DEC-006), not owner decisions. The target-platform decision (Windows and Linux with Arch and Ubuntu priority) is owner decision Q20.

## 4. Commands

All commands run from the repository root unless noted.

### Setup

```sh
npm ci
```

Installs exact frontend dependencies from `package-lock.json`. Cargo resolves locked Rust dependencies from `src-tauri/Cargo.lock` on first build or check. No elevated permissions or system package installs are used by repository scripts.

### Development

```sh
npm run tauri dev
```

One-command desktop launch after setup. It runs the Vite dev server (`beforeDevCommand: npm run dev`) and the Tauri window. Vite watches only local files; `src-tauri/**` is ignored by the Vite watcher. The window title is `CheapApp`.

### Build

```sh
npm run tauri build -- --no-bundle
```

Runs `beforeBuildCommand: npm run build` (strict typecheck + `vite build`), compiles Rust, and writes the binary without creating an OS installer bundle. `frontendDist` is `../dist`. The built binary is designed to open without Vite, network, or a user profile; Phase 6 automated Windows smoke passed with Vite stopped and network available, while real offline launch remains a manual check.

Paths:

- Windows debug/release: `src-tauri/target/debug/cheapapp.exe`, `src-tauri/target/release/cheapapp.exe`
- Linux debug/release: `src-tauri/target/debug/cheapapp`, `src-tauri/target/release/cheapapp`

### Checks

```sh
npm run dev
npm run build
npm run typecheck
npm test
npm run test:watch
npm run lint
npm run tauri -- --version
npm run validate:specs
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo check --manifest-path src-tauri/Cargo.toml
cargo clippy --manifest-path src-tauri/Cargo.toml -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
```

Notes:

- `npm run build` is typecheck plus production frontend build; it does not compile Rust.
- `npm test` is one-shot Vitest; `test:watch` is interactive.
- `npm run validate:specs` passes strict validation for all 18 populated changes (`bootstrap-desktop-shell`, `add-domain-foundation`, and 16 `add-*` changes; 90 required artifacts, 196 requirements, 460 scenarios); no placeholder remains. Passing validation covers proposal structure, requirement/scenario form, and scenario symmetry only, not implementation or executed M1 product tests.
- `cargo test --locked` runs 39 M1a.1 Rust unit tests for the implemented domain/filesystem foundation; all planned product-capability scenarios remain unexecuted.

## 5. Repository tooling configuration

| File | Purpose | Key settings |
|---|---|---|
| `package.json` | Frontend manifest and scripts | `"type": "module"`, engines `node >=22.20.0`, scripts listed above, dedicated `@tauri-apps/cli` and `@fission-ai/openspec` devDependencies |
| `package-lock.json` | npm lockfile | Committed; use `npm ci` for clean install |
| `tsconfig.json` | App/test TypeScript | Strict checks, `noEmit`, `jsx: react-jsx`, includes `src` and `tests` |
| `tsconfig.node.json` | Tooling TypeScript | Strict checks for Vite/tooling configs |
| `vite.config.ts` | Vite and Vitest | React plugin, host `127.0.0.1`, port `1420`, strict port, output `dist`, Vitest `jsdom` with `tests/**/*.test.{ts,tsx}` |
| `eslint.config.js` | Lint | JS/TS strict and stylistic presets, React hooks/refresh rules, browser and Node globals, ignores build outputs and Tauri generated/target outputs |
| `index.html` | HTML entry | Title `CheapApp`, `#root` mount element, module entry `/src/main.tsx` |
| `src-tauri/tauri.conf.json` | Tauri config | Product `CheapApp`, version `0.1.0`, identifier `dev.cheapapp.desktop`, window 1100×720 (min 720×480), resizable, decorations, centered, CSP restricted to self/assets/IPC |
| `src-tauri/Cargo.toml` | Rust manifest | Edition 2024, `cheapapp_lib`, Tauri 2 dependency, release profile for size/performance |
| `src-tauri/Cargo.lock` | Cargo lockfile | Committed; pins Tauri 2.13.1 and transitive crates |
| `src-tauri/build.rs` | Tauri build script | `tauri_build::build()` |
| `src-tauri/capabilities/default.json` | Tauri capability | Main window only, `core:default` permission only |
| `.gitignore` | Ignore rules | Ignores dependencies, build outputs, `src-tauri/target`, `src-tauri/gen`, secrets/env files, local profiles/encrypted backups/plaintext exports, native evidence/logs, OS/editor/agent files; not a substitute for encryption or history cleanup |
| `src-tauri/.gitignore` | Crate-local ignores | Ignores Rust target/generated artifacts |

## 6. Platform differences and prerequisites

### Windows (tested host)

- Requires the MSVC toolchain and Windows SDK compatible with the Rust host target, plus WebView2 Runtime.
- Native window uses WebView2. The CSP in `tauri.conf.json` restricts script/style/image sources to local assets and IPC.
- Optional WebView2 remote debugging can be used only for verification (`WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=...`).

### Arch Linux and Ubuntu (targeted, native checks pending)

- Requires the matching WebKitGTK 4.1 development stack and build tools. Package names differ by distribution; verify with the official Tauri 2 prerequisites page before installing anything.
- Rust must target the host's Linux ABI; Cargo lockfile is shared but native system libraries are not bundled by this repository.
- Native launch, resize, close, and built-binary smoke must be run separately on each distribution. Until then, mark those targets pending rather than passed.

### Cross-platform rules

- Do not assume package names match between Arch and Ubuntu.
- Keep Tauri config and Vite loopback/build paths identical across platforms.
- Do not promise distribution packaging or signing; release identity and signing remain open (OQ-002).
- Development-only identifier `dev.cheapapp.desktop` remains until release identity is confirmed.

## 7. Later engineering direction (document only)

The planned product is a modular monolith:

- **Presentation**: React components handle presentation, navigation, and input.
- **Application commands**: typed commands validate requests and coordinate use cases.
- **Domain (Rust)**: pure modules own money, calendar logic, projections, allocation, and validation.
- **Adapters**: encrypted profile files, backups, imports, exports, market providers, and model providers.
- **IPC**: narrow typed boundary with explicit errors, stable IDs, decimal strings at the JS boundary, and bounded payloads.
- **No runtime dependency on OpenSpec**; no mandatory server, hosted accounts, telemetry, cloud sync, local HTTP backend, central API key, or SQL database for the portable JSON profile format.
- **UI state**: keep decrypted keys and authoritative data operations out of UI state; route every mutation (including accepted AI proposals) through the same validation and persistence paths.

## 8. Alternatives and candidate tools for later evaluation

None of the following are installed for M1 at B0. Evaluate maintenance, permissions, license, bundle cost, precision, and both-platform support before adoption:

| Candidate | Intended use | Status |
|---|---|---|
| CSS variables and Tailwind | Design tokens and styling | Candidate only; not installed |
| Accessible shadcn/ui components | Accessible UI primitives | Candidate only |
| Lucide | Icons | Candidate only |
| Motion with reduced-motion support | Animation respecting reduced motion | Candidate only |
| Zustand | Local UI state | Candidate only |
| Virtualized accessible data grid | Large statement tables | Candidate only |
| Apache ECharts | Charts and heatmaps | Candidate only |
| Rust `serde` | Profile and IPC serialization | Likely later; not a B0 dependency |
| Reviewed exact-decimal or fixed-point solution | Money and quantity precision | Candidate only; selection pending review |
| Maintained cryptographic bindings | Argon2id and XChaCha20-Poly1305 implementation | Candidate only; vetted library and specialist review required |
| CSV/XLSX libraries | Strict prepared import and human-readable export | Candidate only |
| GitHub Actions | CI checks | Candidate only; no workflow files exist at B0 |

Rejected or excluded alternatives: SQL database for the agreed portable JSON format, mandatory backend/server, mandatory hosted account, shared developer provider secret, homemade cryptography, spreadsheet formula execution, arbitrary ODS import, and cross-platform yarn/pnpm lockfiles in this repository (npm is the selected package manager).

## 9. Deferred dependencies

- Most M1 capability libraries (encryption, external decimal library, charts, XLSX/CSV, state management, UI components) remain deferred until their change is approved and designed. Direct Rust dependencies `uuid = 1.30.0` (`v4`) and `time = 0.3.55` (`local-offset`) are installed for the implemented M1a.1 foundation; decimal arithmetic is implemented locally as fixed-scale `i128`.
- OpenSpec remains a development-only CLI dependency; the application must not import it.
- No feature dependency may be installed merely because it is listed as a candidate in the master specification.
- Any future dependency addition must be recorded with its reason, version, license, and platform impact, and must not be committed without human review.
