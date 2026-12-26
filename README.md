# CheapApp

CheapApp is a local-first personal budgeting desktop application. The name plays on the cost of a tool meant to help people save. It is designed for people who currently close their month in a spreadsheet and want quick entry, automated formulas, guided month setup, and an attractive desktop experience while keeping financial records under their own control.

## Current status

The repository is at **B0 blank desktop shell plus the implemented M1a.1 Rust domain/filesystem foundation and reconciled specifications**:

- **Implemented**: a Tauri 2 desktop shell that opens one native window titled `CheapApp` with an intentionally blank, neutral client area and the approved local `CheapApp-Pocket.svg` as its document favicon. It mounts a single empty React root, has local build tooling, has a non-vacuous blank-root test suite (6 tests), and includes a repeatable native smoke procedure with 30 synthetic helper fixtures. Frontend/unit/compile checks pass. On 2026-12-26 the Windows harness passed both built-mode and dev-mode automated smoke: owned window selection, DOM mount, resize/minimize/restore, handle-guarded close, normal built exit 0, dev process/port cleanup, isolated state unchanged, and zero console errors. Real offline launch, human visual review, and Linux checks remain unrecorded. The project owner's reported manual Windows blank-window observation is separate.
- **Documented in Phase 1**: repository rules, project foundation documents under `openspec/project/`, and durable memory under `openspec/memory/`.
- **Populated and strict-validated**: complete change artifacts and delta specs for all 18 changes: `bootstrap-desktop-shell`, `add-domain-foundation`, `add-profiles`, `add-profile-storage`, `add-backups`, `add-categories`, `add-statement`, `add-accounts`, `add-currencies`, `add-holdings`, `add-planning`, `add-budget-summary`, `add-market-data`, `add-dashboard`, `add-personalization`, `add-data-exchange`, `add-ai-assistant`, and `add-support` (90 required artifacts, 196 requirements, 460 scenarios); no placeholder change remains.
- **Implemented and tested in M1a.1**: pure Rust domain and filesystem foundation under `src-tauri/src/{domain,filesystem,platform}` — exact fixed-scale decimals, supported currencies/policy, currency-aware money, calendar/UTC/local-time helpers, rollback detection, typed UUID v4 IDs, user-data path resolution/layout, and safe resource paths. `cargo test --locked` passes 39 unit tests.
- **Not implemented**: product UI, profile encryption/storage, backups, theme/locale loading, and all financial feature screens. No welcome page, sidebar, dashboard, profile wizard, demo grid, onboarding, theme switcher, storage engine, quote fetcher, AI integration, or donation banner exists in the B0 application.

See [openspec/project/roadmap.md](openspec/project/roadmap.md) for milestones and [openspec/project/traceability.md](openspec/project/traceability.md) for the capability, owner-decision, and acceptance-scenario inventory.

## Supported targets versus tested hosts

| Target | Status | Notes |
|---|---|---|
| Windows (MSVC + WebView2) | Targeted and partially verified; B0 frontend/unit/compile checks and Windows dev/built native smoke passed; owner reported manual blank-window observation | Host: Windows 10.0.26300 x64 with Node.js 24.19.0, npm 11.17.0, Rust 1.97.1, and Tauri CLI 2.13.1. Built-mode automated smoke passed on 2026-12-26 with Vite stopped and network available; dev-mode automated smoke also passed with zero console errors, process/port cleanup, and normal wrapper exit code 0 (native wrapper exit remains unverified by design). Real offline launch, human visual review, and Linux checks remain pending. |
| Arch Linux (WebKitGTK 4.1) | Targeted, not run | Package names differ by distribution; verify the official Tauri 2 prerequisites before installing anything. |
| Ubuntu (WebKitGTK 4.1) | Targeted, not run | Same prerequisite check as Arch Linux. |

The supported target decision is binding (owner decision Q20: Windows and Linux with Arch and Ubuntu priority). The owner-reported manual Windows observation is not a substitute for automated native launch, resize, built-binary, offline, or per-target evidence; those checks have not yet been recorded per target and must be run separately on each host because a DOM test does not prove native window behavior. Windows dev/built automated evidence does not verify real offline startup or Linux.

## Prerequisites

Recorded tested toolchain on the B0 Windows host:

- Node.js `24.19.0` (project engine minimum is `>=22.20.0`)
- npm `11.17.0`
- Rust stable `1.97.1` with Cargo `1.97.1`
- Tauri CLI `2.13.1` installed locally as a project dev dependency
- OpenSpec CLI `2.4.2` installed locally as a project dev dependency

Platform prerequisites:

- **Windows**: Microsoft Visual C++ Build Tools/MSVC toolchain and the WebView2 Runtime. Verify current official instructions at <https://v2.tauri.app/start/prerequisites/>.
- **Arch Linux and Ubuntu**: WebKitGTK 4.1 development stack and required build tools. Do not assume package names are identical across distributions; check the official Tauri 2 prerequisites for each target.

The application uses the native system webview; no global npm packages, elevated permissions, or system package changes are made by this repository's setup commands.

## Clean setup

From the repository root, with the prerequisites installed:

```sh
npm ci
```

`npm ci` installs the exact frontend dependency tree from `package-lock.json`. Rust dependencies are pinned by `src-tauri/Cargo.lock` and are fetched by the first Cargo/Tauri command. Do not use `npm install` for a clean verification run because it can update the lockfile.

## Run the desktop shell

One-command desktop launch after setup:

```sh
npm run tauri dev
```

This starts the local Vite development server on `127.0.0.1:1420` with a strict port and launches the Tauri desktop window. Close the window to exit normally. The development server is local tooling only; the built binary does not require it.

## Build

Build the desktop binary without installing an OS bundle:

```sh
npm run tauri build -- --no-bundle
```

The frontend production build runs automatically through Tauri's `beforeBuildCommand`. Built binaries are written under:

- Windows: `src-tauri/target/release/cheapapp.exe` (debug: `src-tauri/target/debug/cheapapp.exe`)
- Linux: `src-tauri/target/release/cheapapp` (debug: `src-tauri/target/debug/cheapapp`)

Frontend-only build:

```sh
npm run build
```

## Checks

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server only |
| `npm run build` | Strict TypeScript checks plus production frontend build |
| `npm run typecheck` | Strict TypeScript checks for app and tooling configs |
| `npm test` | One-shot Vitest tests: blank-root regressions and native smoke helper fixtures |
| `npm run lint` | ESLint across repository scripts and source |
| `npm run tauri -- --version` | Confirm the project-local Tauri CLI |
| `npm run validate:specs` | Strict OpenSpec validation of all changes |

Rust checks against the Tauri crate:

```sh
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo check --manifest-path src-tauri/Cargo.toml
cargo clippy --manifest-path src-tauri/Cargo.toml -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
```

`npm run validate:specs` passes strictly for all 18 populated changes (90 required artifacts, 196 requirements, 460 scenarios; no placeholders). Strict validation covers proposal structure, requirement/scenario form, and scenario symmetry only; it does not prove implementation or executed M1 tests.

Native smoke instructions, including optional Windows WebView2 DOM assertions, are in [tests/native/README.md](tests/native/README.md).

## Troubleshooting

- **Port 1420 already in use**: Vite uses strict port `1420`. Stop the process already bound to `127.0.0.1:1420`, then rerun `npm run tauri dev`.
- **Windows build cannot find linker or Windows SDK**: install the Visual Studio C++ Build Tools with the MSVC toolchain and confirm `rustc` targets the matching MSVC host toolchain.
- **Blank window does not open on Windows**: verify the WebView2 Runtime is installed. Runtime and navigation errors are failures, not intentional blankness.
- **Linux build complains about webkit or gtk headers**: install the WebKitGTK 4.1 and related Tauri prerequisites for that distribution, then rerun `cargo check` and `npm run tauri dev`.
- **`npm ci` fails**: confirm Node.js is within the supported range (`>=22.20.0`, tested `24.19.0`) and that `package-lock.json` is present and unmodified.
- **OpenSpec validation fails**: a failure for any populated change is a real blocker and must not be suppressed. The current repository expects 18/18 populated changes passing strict validation.
- **A blank window appears unexpectedly blank during development**: intentional B0 blankness contains one mounted `main[data-testid="cheapapp-blank-root"]` with zero children and no console errors. A blank screen caused by a panic, failed navigation, or JavaScript exception is a failure.

## Planned product features (not implemented)

The public MVP is planned as 16 proposed M1 capability changes; `add-domain-foundation` plus the implemented M1a.1 Rust foundation are prerequisite work. All 16 (`add-profiles`, `add-profile-storage`, `add-backups`, `add-categories`, `add-statement`, `add-accounts`, `add-currencies`, `add-holdings`, `add-planning`, `add-budget-summary`, `add-market-data`, `add-dashboard`, `add-personalization`, `add-data-exchange`, `add-ai-assistant`, `add-support`) plus the B0 shell change and `add-domain-foundation` are authored as changes; no product feature in this table is implemented:

| Milestone | Capabilities |
|---|---|
| M1a foundation | Shared Rust domain/filesystem foundation (implemented primitives only), profiles, profile storage, encrypted backups, personalization/settings foundation |
| M1b core ledger | Categories, keyboard statement, accounts, currencies |
| M1c planning | Monthly planning, budget summary and reserve coverage |
| M1d valuation and exchange | Holdings, market data, dashboard, XLSX/CSV data exchange |
| M1e release | Complete five-theme coverage, AI assistant, voluntary support |

See [openspec/project/product.md](openspec/project/product.md) for boundaries, vocabulary, workflows, and screen map; [openspec/project/roadmap.md](openspec/project/roadmap.md) for milestones and readiness criteria; and [openspec/project/architecture.md](openspec/project/architecture.md) for the planned modular monolith.

## Privacy boundaries

- CheapApp is local-first. No mandatory server, hosted user account, telemetry, cloud sync, local HTTP backend, or central API key is required.
- The B0 blank shell does not create a user profile, does not make provider requests, and does not transmit financial data.
- The planned profile is one portable encrypted file. Secrets and plaintext keys must never be stored in Git, fixtures, memory, logs, or prompts.
- Network services are optional and client-initiated. Market-data providers must never receive account quantities, balances, statement rows, filenames, or credentials. Rendering support must not contact a provider; only explicit activation opens a reviewed external URL without financial/profile state.
- AI is optional and permissioned per field or group; its integration belongs to M1 and requires explicit user confirmation before applying any proposed mutation.
- XLSX exports are plaintext derived files outside encrypted profile protection. The planned local PNG Share image is derived disclosable content built from an allowlisted preview snapshot only, with no desktop screenshot, hidden text, raw transaction rows, identifiers, paths, or AI context; neither format is uploaded automatically.
- UI localization supports Russian and English from launch per profile; repository authoring remains English.

## Repository map

```text
AGENTS.md                  Short agent entry point
README.md                  This overview and setup guide
CHANGELOG.md               Unreleased actual changes only
openspec/
  RULES.md                 Authoritative standing agent rules, including public-repository security rules
  config.yaml              OpenSpec schema, context, and artifact rules
  CheapApp-Master-Spec.md  Ignored local reference; may be absent in a clone
  CheapApp-Phase-1-Review.md  Local review and Phase 2 handoff (ignored reference)
  CheapApp-Phase-3-Review.md  Local review and Phase 4 assignment (ignored reference)
  project/                 Product, stack, architecture, security, design, roadmap, traceability
  memory/                  Handoff index, decisions, lessons, known issues, conventions
  changes/                 bootstrap-desktop-shell + 16 add-* changes (17 total: all populated and strict-validated)
  specs/                   Verified baseline specs only (currently empty)
  changes/archive/         Completed and synchronized changes only (currently empty)
src/                       React and strict TypeScript B0 frontend
src-tauri/                 Tauri 2 Rust shell and configuration
tests/                     Vitest blank-root/native-helper tests and native smoke procedures
```

Files matching `openspec/CheapApp-*.md` are ignored local review/specification references and may be absent in a clone. Routine tracked checks (strict validation, counts, Vitest, and build checks) do not require them; checks that compare against the external master specification are unavailable when that file is absent.

## Contribution entry point

Read [AGENTS.md](AGENTS.md) first, then [openspec/RULES.md](openspec/RULES.md) and [openspec/memory/index.md](openspec/memory/index.md). All authored repository documentation is English; the product UI is specified in Russian and English from launch. Do not implement M1 features during B0. Any commit, push, publication, or Git index change requires explicit human authorization for that specific action after the required review package is presented. Do not report an artifact as complete without verifying its existence and substantive content.
