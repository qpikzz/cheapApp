# Spec Delta: desktop-shell

## Purpose

Define the B0 native desktop shell behavior, its blank client area, reproducible local tooling, fail-closed native verification, and per-host evidence obligations for CheapApp before M1 product capabilities are implemented.

## ADDED Requirements

### Requirement: Native desktop window

The application SHALL launch one native Tauri 2 desktop window titled `CheapApp` with normal OS decorations and resize, minimize, restore, and close behavior. The declared default size SHALL be 1100×720 with a 720×480 minimum. Supported targets SHALL be Windows, Arch Linux, and Ubuntu in line with owner decision Q20.

#### Scenario: B01 development launch opens one blank window

- **WHEN** the documented `npm run tauri dev` command is launched after clean setup on a supported target
- **THEN** exactly one visible native window titled `CheapApp` appears, the local document completes loading, and React mounts one empty `main[data-testid="cheapapp-blank-root"]` with no console errors

#### Scenario: B02 resize minimize and restore keep the shell usable

- **WHEN** the native window is resized, minimized, and restored
- **THEN** the neutral client area continues to fill the viewport without scrolling, template content, console errors, or feature UI

#### Scenario: B03 built binary opens without the development server

- **WHEN** the built binary is started with Vite stopped and network access unavailable
- **THEN** local assets load and the same single blank native window opens without requiring a development server or external request

### Requirement: Intentional blank client area

The client area SHALL render exactly one full-viewport `main[data-testid="cheapapp-blank-root"]` with an empty child list and the neutral background `#ececec`. It MUST show no visible text, buttons, links, inputs, media, logos, loaders, placeholder notices, webview scrollbars, or remote assets, and MUST have a mounted React root.

#### Scenario: Initial render is intentionally blank

- **WHEN** the local document finishes loading in a supported webview
- **THEN** `#root` has one mounted main element with zero child nodes and zero text, the body is blank, and the neutral background fills the viewport with hidden overflow

#### Scenario: Resized and restored render remains blank

- **WHEN** the OS window dimensions or minimized state change
- **THEN** the same single empty main element still fills the viewport and contains no controls, media, visible text, or unexpected resource origins

#### Scenario: Failed render is distinguished from blankness

- **WHEN** a browser test renders a missing root, a visible child, visible text, or no `#root` element
- **THEN** the blank-root assertion fails with a distinct error rather than accepting the state as intentional blankness

### Requirement: Root-mount regression coverage

The repository SHALL include non-vacuous Vitest and jsdom tests for the blank shell. The tests MUST distinguish an empty mounted main from missing mount, visible child, visible text, starter controls or media, and a missing `#root` mount element.

#### Scenario: B05 B0 regression suite rejects visible or missing roots

- **WHEN** the blank-root regression tests run against valid and failing fixtures
- **THEN** the valid empty main passes while missing-mount, visible-child, visible-text, and missing-`#root` fixtures fail for their intended reasons

### Requirement: Native close and cleanup

Closing the only `CheapApp` window SHALL end normal application access. The app MUST exit normally without creating a user profile or application data file, and cleanup MUST leave no owned CheapApp process running. Built mode MUST assert a successful native exit code and report its code and signal.

#### Scenario: B04 closing the only window exits cleanly

- **WHEN** the only native window is closed in dev or built mode
- **THEN** the owned app process exits, no hidden owned process remains, no `.chp-profile` or application data is written in the isolated test location, and built mode records a successful exit code with no signal

#### Scenario: Abnormal native termination fails verification

- **WHEN** a built app fixture exits nonzero, terminates by signal, times out, or reports a spawn error
- **THEN** native verification fails and reports the abnormal status instead of recording a successful run

#### Scenario: Development native exit remains explicitly unverified

- **WHEN** the development wrapper exits normally but its native app exit status cannot be observed directly
- **THEN** the report records the wrapper status and marks the native exit status unverified while separately confirming that the owned app process disappeared

### Requirement: Reproducible local tooling

The repository SHALL provide lockfile-backed npm scripts for `dev`, `build`, `typecheck`, `test`, `lint`, `tauri`, `openspec`, and `validate:specs`, plus Rust format, check, Clippy, and test commands against `src-tauri/Cargo.toml`. Dependency installation MUST use the committed lockfiles, and B0 MUST not install M1 feature dependencies or make provider requests.

#### Scenario: Clean installation uses locked dependencies

- **WHEN** a supported host runs `npm ci` and the initial Cargo command from the documented setup
- **THEN** frontend dependencies resolve from `package-lock.json` and Rust dependencies resolve from `src-tauri/Cargo.lock` without requiring global npm packages or elevated changes

#### Scenario: B0 checks run without M1 implementation

- **WHEN** the documented frontend and Rust checks run at B0
- **THEN** type checks, blank-root tests, lint, frontend build, Rust format, Rust check, and Clippy are reported from actual outcomes while M1 features and provider calls remain absent

### Requirement: Per-target native evidence

Verification records SHALL report Windows, Arch Linux, and Ubuntu separately as passed, failed, not run, or pending with a reason. Windows automation MUST NOT establish Linux verification. Native launch evidence MUST distinguish actual execution from manual checklists.

#### Scenario: Windows host evidence is recorded separately

- **WHEN** checks run on the available Windows host
- **THEN** the progress record lists each executed frontend, Rust, and native check with its actual outcome and notes that a headless build is not a visible launch

#### Scenario: Unavailable Linux hosts remain pending

- **WHEN** Arch Linux or Ubuntu native checks have not been executed on their hosts
- **THEN** the record marks those target checks not run or pending and keeps the limitation visible in traceability and memory

### Requirement: Owned loopback debugging target

The native smoke automation SHALL select an unused loopback debugging port per run and abort on collision. It MUST accept only one page target whose exact parsed origin equals the run mode origin: `http://127.0.0.1:1420` for dev or `http://tauri.localhost` for built. It MUST fail closed on no match, ambiguous matches, or socket ownership outside the selected endpoint and MUST NOT reload or capture rejected pages.

#### Scenario: Unrelated or misleading target is rejected

- **WHEN** the JSON debug listing contains only an unrelated origin or a URL whose path contains the expected host text
- **THEN** target selection rejects the listing without reloading or capturing any page

#### Scenario: Ambiguous target or occupied port is rejected

- **WHEN** two page targets match the exact origin or the requested debug port is occupied
- **THEN** the run aborts with an ownership or collision failure before interacting with a page

#### Scenario: Expected single target is selected and rechecked

- **WHEN** exactly one page target matches the exact origin on the selected loopback endpoint
- **THEN** the run accepts that target and rechecks its identity before reload and before each screenshot, failing if the identity changes or becomes ambiguous

### Requirement: Owned process and single-window guards

The native smoke automation SHALL derive app ownership from the spawned launcher process or its descendants, never by choosing a process name. It MUST require exactly one visible top-level `CheapApp` app window owned by the test process, exclude only the verified owned Windows WebView2 runtime helper signature, revalidate its handle before every window action, use equivalent dev and built guards, and fail closed on unknown windows, duplicate helpers, changed handles, or unproven ownership.

#### Scenario: Multiple owned processes or windows fail

- **WHEN** the spawned process tree exposes more than one owned `cheapapp` process, more than one app window, an unknown visible window, or duplicate runtime helpers
- **THEN** verification fails before CDP interaction with the shell

#### Scenario: Ownership ambiguity fails immediately

- **WHEN** process enumeration returns more than one owned candidate for the same test run
- **THEN** ownership selection rejects the run rather than choosing one candidate

### Requirement: Mode-separated private evidence

The native smoke automation SHALL write dev and built reports, stdout logs, stderr logs, and page screenshots into separate mode-specific paths. Output directories inside the repository MUST be refused. Reports and logs SHALL persist across consecutive dev and built runs.

#### Scenario: Consecutive mode runs retain separate evidence

- **WHEN** dev and built smoke runs are written consecutively under the same configured output root
- **THEN** each mode has its own directory, report file, log files, and screenshot names and both reports remain readable after the second run

#### Scenario: Repository output is refused

- **WHEN** an output path resolves inside the repository tree
- **THEN** the harness refuses to start and reports that proof output must be outside the repository

### Requirement: Isolated state and honest offline claims

The native smoke automation SHALL run the app with isolated application-data and temporary locations, compare isolated state before and after, and fail if data appears unexpectedly. It MUST confirm Vite is stopped before a built-mode check, avoid collecting unrelated user files or screenshots, and MUST NOT claim a real offline launch unless network unavailability was actually observed.

#### Scenario: Unexpected application state changes fail the run

- **WHEN** a run creates or removes files in the isolated application-data locations compared with the pre-launch snapshot
- **THEN** verification fails with the changed state locations

#### Scenario: Built check refuses a running Vite server

- **WHEN** port 1420 is still accepting connections before a built-binary smoke check
- **THEN** the harness fails before launching the built binary and instructs the operator to stop Vite

#### Scenario: Offline launch remains a manual observation claim

- **WHEN** the automated harness runs on a host without disabling OS networking
- **THEN** the report records offline launch as unverified and requires a separate manual offline observation instead of claiming offline success
