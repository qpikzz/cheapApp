# CheapApp | Master specification and local agent instructions

Edition 1.0 · 2026-12-24 · English · Single-file handoff

## 0. Execute this assignment

You are the local coding agent working in the owner's CheapApp workspace. Read this entire document once. Then **create real files, install project-local build dependencies as needed, build, launch and verify a minimal desktop application, and populate the complete English specification set**. Deliver a working project tree for human review. A plan, a directory listing, a browser page or a collection of empty templates is insufficient.

There are two different deliverables in the same repository.

| Boundary | Implement during this run | Document during this run |
|---|---|---|
| B0 bootstrap | One native window with an intentionally blank client area, build tooling, checks, agent workflow and project documentation | Actual setup, exact versions, verification evidence and limitations |
| M1 product | No user-facing features | All future MVP capabilities in sections 6–10, including edge cases, interfaces, acceptance examples and dependencies |

**Stop at B0.** Do not build a welcome page, sidebar, dashboard, profile wizard, demo grid, onboarding, theme switcher, storage engine, quote fetcher, AI integration or donation banner. Do not make live provider requests. The blank window is deliberate. No commit, push, publication, deployment or automatic feature implementation is authorized.

Everything required to understand the product is here. No earlier chat, spreadsheet, canvas, project notes or private accounts are required. This document records product intent. It does not assert any code exists.

- **Owner decision** means binding product behavior unless the owner changes it. The final answers in section 10 override preliminary ideas.
- **Engineering default** means a concrete recommendation you may adopt now for reversible implementation choices. Record it as such. Do not attribute it to the owner.
- **Open** means document the decision, impact and recommended next step. Do not silently invent a final policy. An unresolved future feature must not block the blank shell.
- **English only** for all authored repository instructions, specifications, requirement headings, scenarios, tasks, design notes, configuration prose, memory, comments, test names, README and changelog. English documentation does not limit future UI locales or international input. Preserve standard identifiers, product names and machine-generated formats.

## 1. Safe execution order

1. Inspect the actual workspace, applicable instructions, manifests, lockfiles and existing OpenSpec layout. Identify the repository root. In an empty designated root work there. In a parent workspace create one CheapApp directory. Never create CheapApp/CheapApp by accident. Do not initialize Git, add remotes or switch branches without a request.
2. If Git exists inspect branch, status including untracked files, working diff and staged diff. Preserve local edits, the index, unrelated files, existing instructions and this input. Translate and reconcile existing project documents in place where safe. Report concrete conflicts. Never erase an existing UI just to satisfy the blank window. In an occupied app use a separate scaffold path or seek direction on the collision.
3. Check OS, architecture, graphical session, Node, package manager, Rust, Cargo, Tauri prerequisites and OpenSpec CLI. Record detected versions. Use supported compatible stable releases, respect existing compatible locks and avoid global changes. Do not use elevated permissions or install system packages silently.
4. Establish the agent guide, rulebook, OpenSpec configuration, memory index and bootstrap change first. Then draft the complete M1 product documentation and change specifications. Use the traceability map to prevent omissions. Generate the minimal shell, run checks, fix failures within scope, update evidence and report.
5. If an installer cannot run, create the equivalent files directly where practical. If dependencies, display, rights or network prevent a check, finish independent work and give the exact failed command, cause and rerun instructions. Never fabricate a lockfile, a passing run or a screenshot. A second run must preserve reviewed decisions and resume unfinished work without duplicating changes.

## 2. Technical baseline

### B0 build choices | engineering defaults selected for this assignment

Use **Tauri 2 + Rust stable + React + strict TypeScript + Vite + npm** in a fresh project. Use the official Tauri 2 React TypeScript template as a starting point or create an equivalent minimal layout. Use the native system webview and local built assets. A native shell allows a narrow Rust boundary for future financial logic and portable files while React supports a keyboard-heavy UI. Budget for testing Windows WebView2 and Linux WebKitGTK separately. The owner knows basic Python and JavaScript and works with AI agents. Keep tooling understandable and document every step.

- Target Windows and Linux, prioritizing Arch Linux and Ubuntu. Check the relevant official prerequisite instructions on the machine. Windows needs the appropriate MSVC toolchain and WebView2. Linux needs the matching WebKitGTK 4.1 development stack and build tools. Do not assume package names match between distributions.
- Choose a compatible maintained Node LTS and record the exact tested toolchain. Use a local Tauri CLI matching the Rust major. Include package.json, package-lock.json, tsconfig files with strict checks, Vite configuration, index.html, src/main.tsx, src/App.tsx, minimal local CSS, src-tauri/Cargo.toml, Cargo.lock, build.rs, tauri.conf.json, Rust entry points and required icons or capabilities. Keep valid platform resources. Remove template demo assets, sample commands, unused plugins, startup traffic and unused permissions.
- Use the window title CheapApp. Keep normal OS decorations, close, minimize and resize behavior. Render one empty full-viewport main element with a plain neutral background and an internal test identifier. No visible text, controls, logos, links, loaders, webview scrollbars or placeholder notices. No remote assets. The page must have a mounted React root. An empty screen caused by a panic, failed navigation or JavaScript exception is a failure.
- Align Vite's loopback address, strict port, build output and Tauri devUrl/frontendDist. Use beforeDevCommand and beforeBuildCommand without recursive scripts. The development server is local tooling. A built binary must open with no server, network or user profile. On close terminate the shell normally. Avoid hidden tray processes.
- Provide root npm scripts for dev (Vite), build (type check plus production frontend build), typecheck, test (one-shot), lint, and tauri (local CLI). Document npm ci after generating the lock, npm run tauri dev and npm run tauri build -- --no-bundle, or tested equivalents for the selected version. Supply an executable non-vacuous blank-root test using Vitest and a compatible DOM environment. Include a repeatable native smoke procedure under tests/. No empty tests solely to make a command green.
- Ignore dependency/build outputs, machine secrets, local profiles, automatic copies and sensitive exports. Keep application lockfiles, intended test fixtures, specs and agent memory under version control. Do not publish a package, reserve a real domain or select an open-source license on the owner's behalf. Use a documented development-only app identifier until confirmed.

### Later engineering direction | document only

Use a modular monolith. React components handle presentation, navigation and input. Typed application commands validate requests and coordinate use cases. Pure Rust domain modules own money, calendar logic, projections and validation. Adapters handle encrypted files, imports, exports, market providers and model providers. No mandatory server, hosted user accounts, telemetry, cloud sync, local HTTP backend or central API key.

Keep dependency direction toward domain contracts. Use narrow typed IPC, explicit errors, stable IDs, decimal strings at the JS boundary and bounded payloads. Keep decrypted keys and authoritative data operations out of UI state. Provide only view data needed by a screen. Route all mutations, including accepted AI proposals, through the same validation and persistence paths. Describe interfaces and failure modes in design documentation. Avoid creating empty abstractions or placeholder modules at B0.

Candidate tools for later evaluation include CSS variables and Tailwind, accessible shadcn/ui components, Lucide, Motion with reduced-motion support, Zustand for local UI state, a virtualized accessible data grid, Apache ECharts, Rust serde, a reviewed exact-decimal or fixed-point solution, maintained cryptographic bindings, CSV/XLSX libraries and GitHub Actions. None of these candidates is a reason to install feature dependencies now. No SQL database is required for the agreed portable JSON format. Check maintenance, permissions, license, bundle cost, precision and both platforms before adoption.

## 3. Repository contract

Keep the following paths relative to the repository root. Angle brackets describe variables. Do not create literal placeholder directories. Use concise, linked documents. Put each rule in one authoritative place and refer to it elsewhere.

| Path | Required outcome |
|---|---|
| AGENTS.md | Short entry point. Explain CheapApp, where to start, the map below, memory handoff and Git stops. Point to openspec/RULES.md first. |
| README.md | User-facing overview, current blank-shell status, supported targets versus tested hosts, prerequisites, exact clean setup/run/build instructions, troubleshooting, future features clearly marked, privacy boundaries and contribution entry point. |
| CHANGELOG.md | Unreleased section containing only actual bootstrap changes. No fictional releases. |
| openspec/config.yaml | Installed-schema-compatible OpenSpec config with compact English context and artifact rules. |
| openspec/RULES.md | Complete standing instructions from sections 4–5. |
| openspec/project/product.md | User problem, goals, non-goals, vocabulary, workflows, screen map, all MVP boundaries, decisions and open questions. |
| openspec/project/tech-stack.md | Actual versions, commands, reasons, platform differences, alternatives, toolchain prerequisites and deferred dependencies. |
| openspec/project/architecture.md | Module boundaries, ownership, data flow, operations vs snapshots, portable format, calculations, failure and migration paths. Include at least one useful diagram. |
| openspec/project/security.md | Threat model, file format, data lifecycle, backups, permissions, AI boundary, imports, release checks and unresolved security decisions. |
| openspec/project/design-system.md | Desktop layout, keyboard behavior, table states, accessible colors, theme tokens, charts, error and empty states, five complete theme directions. |
| openspec/project/roadmap.md | B0 and staged M1 slices, dependencies, readiness criteria, post-MVP ideas and exclusions. |
| openspec/project/traceability.md | Map each capability and each Q01–Q20 to a spec path, requirement, named scenario, status and future or actual test. |
| openspec/memory/ | Populate index.md, decisions.md, lessons.md, known-issues.md and conventions.md as specified below. |
| openspec/specs/ | Verified baseline capabilities only. |
| openspec/changes/ | Bootstrap work and complete proposed M1 changes, one directory per change. |
| openspec/changes/archive/ | Completed and synchronized changes only. Create folder if absent. Do not invent history. |
| src/, src-tauri/, tests/ | Working B0 files and tests from section 2. |

### OpenSpec conventions

"OpenSpec++" is CheapApp's local name for standard OpenSpec plus project documents, durable memory and progress notes. No third-party fork is assumed. Prefer official @fission-ai/openspec. Probe openspec --version, openspec --help and subcommand help. Use the installed spec-driven schema and local templates. Prefer project-local tooling and avoid overwriting existing agent integrations. If unavailable, write compatible Markdown manually and report CLI validation pending. Do not make the application depend on OpenSpec at runtime.

Use an active change named bootstrap-desktop-shell for B0. For every product capability in section 7, create one proposed change named add-<capability> unless an existing equivalent should be reused. Place requirements at openspec/changes/<change>/specs/<capability>/spec.md. For B0 the capability is desktop-shell. If already present in the baseline, use the correct delta type and retain the full changed requirement. Do not apply pending M1 changes. During this handoff leave B0 available for human review. Synchronize verified behavior into openspec/specs/<capability>/spec.md at archive time. Do not duplicate planned features as shipped specs. A new repo may have no baseline specs before its first archive.

For each change populate proposal.md (problem, scope, non-goals, dependencies, impacts), design.md (approach, alternatives, boundaries, errors, migration and tests), specs/.../spec.md (behavior), tasks.md (numbered checkboxes grouped by user-visible outcome, tests and docs alongside each slice), and progress.md (state and next step). Preserve CLI metadata such as .openspec.yaml if the installed workflow uses it. A proposed change has real requirements, a design and unchecked implementation tasks. Writing a spec does not complete an implementation task.

Use stable capability slugs, unique requirement titles, short normative SHALL statements and testable scenarios. Each independent rule needs a requirement or explicit coverage in another requirement. Provide normal and boundary cases. Use proper headings and fully observable outcomes. Example delta fragment follows.

~~~markdown
## ADDED Requirements

### Requirement: Independent account balances
The system SHALL keep manually entered balances unchanged when a statement row is recorded, edited or deleted.

#### Scenario: Linked expense
- **GIVEN** a debit balance of RUB 10,000
- **WHEN** the user records a RUB 500 expense linked to the account
- **THEN** the expense total increases by RUB 500
- **AND** the stored account balance remains RUB 10,000
~~~

Use an appropriate Purpose and Requirements section for canonical baseline files. Validate with installed CLI help and strict validation for all specs and changes, for example openspec validate --all --strict when supported. Enumerate discovered changes. An empty successful validation run cannot prove coverage. Keep custom guidance outside unsupported YAML keys.

## 4. Standing rules for every coding agent

Write these rules into openspec/RULES.md in English. Include documentation-only work. Keep AGENTS.md brief and point to them.

### Human review and Git

- Start with git status --short --branch, git diff and git diff --cached in a Git repository. Account for untracked and binary files. Preserve others' changes including the index. If work overlaps and cannot be isolated, explain the collision and request a decision. Never run blanket staging or destructive cleanup. For this assignment leave edits unstaged. Include safely reviewable content of new files, which an ordinary diff can omit.
- **Before each commit**, self-review only intended hunks, check for secrets, unintended changes and deletions. Present branch, base HEAD or unborn state, file list, full exact reviewable diff, binary review method, tests, unrun checks, risks and proposed message. Ask a human to review and explicitly authorize that specific local commit. Stop. If authorized, stage only approved hunks as needed, compare the exact staged content, branch and HEAD to approval. If anything material changed, show the revised diff and obtain fresh review. Commit only the approved snapshot, verify it and report its hash. Stop again.
- **Before each push**, verify the destination and current remote state. Show sanitized remote address, source and target branches, all outgoing hashes and messages including previous sessions, combined diff, checks and known consequences such as deployments. For a new branch show creation and comparison base. Request separate explicit human review and push approval. Stop. Recheck destination, remote tip and exact outgoing set before pushing only the approved ref. If different, repeat review. Verify remote result and report hash.
- A request to build, passing checks, silence, a previous approval or another AI review never authorizes a new Git action. Approval for a commit never authorizes a push. Do not bypass controls through scripts, IDEs, hooks, APIs or delegated agents. Do not disable repository checks. History rewrites, force pushes, deletion of branches, discarding edits, releases and publication require separate informed permission. These are agent instructions. Do not claim technical enforcement unless independently installed and tested.

### Implementation discipline

Read current specs, decisions, task notes and code. Resolve consequential conflicts before the disputed change. Work in small verifiable steps. Keep unrelated cleanup separate. Make reversible choices independently within scope. Escalate changes to product intent, profile compatibility or data access. Update the active change as understanding improves. Archive verified changes only.

Keep architecture maintainable and flexible. Apply separation of responsibilities, dependency inversion, DRY, KISS and YAGNI pragmatically. Each abstraction must solve an identifiable problem. Keep financial rules in one place. Avoid premature plugins, unused layers and speculative infrastructure. Use clear domain vocabulary, cohesive functions, readable types and consistent formatting. Comment reasons, tradeoffs, constraints and surprising edge cases. Maintain comments when logic changes. Avoid narrating obvious code. Evaluate dependencies and record significant choices.

Never store real financial data, secrets, access tokens, personal profiles or private logs in Git, fixtures, memory or prompts. Use synthetic examples. Errors must state what failed, whether data was saved and how to proceed. Verify normal, failure and boundary paths. Add regression tests where feasible. State actual OS coverage, keyboard and theme checks when relevant. Do not silently mark a blocked check successful.

## 5. Persistent agent memory

Implement a lightweight handoff protocol tracked as ordinary project Markdown. Memory is evidence and context. It is never authorization to send data, commit or push.

1. Start each session with AGENTS.md, RULES.md and memory/index.md. Read only relevant project docs, specs and decision entries. For an existing change read progress.md, tasks.md and its delta before editing. Compare them with files, Git and tests. Reconcile stale statements explicitly.
2. After each meaningful step update the relevant checkboxes and append a concise dated entry to progress.md. Before pausing replace the current handoff summary. Preserve evidence and reasons, not private reasoning or raw transcripts.
3. At completion extract reusable decisions and lessons once. Link them from the index. Keep task-specific details with the change through archival. Never duplicate the entire task history in global memory.
4. When another agent resumes, it should know the last verified state, changed files, why a choice was made, actual checks, unresolved risks, Git state and the next executable action without needing this conversation.

| File under openspec/memory/ | Seed content and maintenance |
|---|---|
| index.md | Links by domain, active B0, proposed M1 list, most recent handoff, verification gaps and pointers to durable decisions. |
| decisions.md | Stable DEC IDs with status, origin (owner or engineering), context, choice, rationale, consequences, affected specs and supersession links. Seed independent balances, recommendations, profile portability, currency model, human review gates and stack defaults. |
| lessons.md | Record symptom, cause, fix and prevention from actual observations. Start with spreadsheet pitfalls in section 6, explicitly attributed to legacy analysis. |
| known-issues.md | Evidence, impact, affected environment, next check and state for actual blockers. Track open product questions separately from observed defects. Do not fabricate bugs. |
| conventions.md | English-only docs, naming, date and money formats, dependency direction, test placement, versioning and links to the rules. |

Minimum progress.md fields: change ID, phase, timestamp with zone, objective, last verified result, task IDs, what changed and how, brief rationale, files, exact commands and outcomes, skipped checks and reasons, open risks, next action and Git/review state. Use proposed, in progress, blocked, ready for review or archived accurately. Do not fill a proposed change with fictional work.

## 6. Product and legacy workflow

CheapApp is an open-source personal budgeting desktop application. The name plays on the cost of a tool meant to help people save. The founder spends roughly one day closing a spreadsheet month and another preparing the next. Preserve quick spreadsheet entry, automate formulas and month setup, offer an attractive desktop experience, and keep financial records under the user's control.

The five legacy worksheet roles are Income, Expenses, Statement, Accounts and Summary. Statement rows used type, month, category, subcategory, amount and comment. Income and Expenses compared conditional sums of actual rows against manually entered targets. Accounts contained separate balance observations. Summary compared actuals with targets, calculated income minus expenses, capital, months covered, and recommended top-ups. Reproduce that reasoning without requiring formulas, copying ranges or importing the workbook.

Legacy lessons: month names without years collide, matching by subcategory text can mix unrelated groups, copied cell references drift, and division by zero produces errors. Use dates, stable references, query-based projections and defined empty states. Keep category labels editable. Never copy real user financial data from a demo. A transfer from a parent can be income. A transfer between one's own accounts does not belong in the statement.

The product must work for several people sharing one computer. Each profile is independent and portable. The main workflow is open profile, enter statement rows, reconcile manual balances, review plan vs actual, decide what to do with surplus, and prepare a future month. Network services are optional. No server run by CheapApp is needed. Avoid forcing an account registration with a third party for basic budgeting.

## 7. Capability catalog | specify all, implement none at B0

Each numbered heading supplies an exact capability slug and the minimum content for its proposed change. Expand the rules into English requirements and runnable-in-principle scenarios with explicit results. Keep calculations in their owning capability and link consumers. Sections 8–10 are part of this catalog.

### 7.01 profiles

Create, select, open, switch and manually exit independent profiles. Open by file path after copying to a different machine. Use a display name distinct from public filename/login. Default filename may be login.chp-profile. Allow rename without identity loss. Store a stable UUID inside the encrypted content. Record birth date instead of a stale age field, base currency, profile preferences and creation/update timestamps. Do not require disclosure of birth date without a confirmed need. Keep theme, category configuration and planning settings isolated per profile.

Manual exit and closing the application end access. Reopening always requests the password. No idle or OS-lock logout in MVP. Document exposure while left open. Switching must clear the previous UI state and prevent a late request from writing into another profile. A failed unlock must expose no profile contents. Cover switching, cancel, wrong password and re-opening on a second OS.

### 7.02 profile-storage

Own versioned profile encoding, open/save, change password, safe replacement and migration behavior from section 8. Preserve one portable primary file. Reject damaged or unsupported input without overwriting it. Test interruption during save and migration, stale simultaneous writers, unusual filenames, moving between OSes and failure during password change. Keep successful last-saved state recoverable.

### 7.03 backups

With automatic backups enabled, save one encrypted backup per calendar month per profile to a selected directory. Keep the last three calendar months of automatic copies. Provide an off switch. Engineering default: trigger once at first successful opening or safe checkpoint of the month, including a session spanning month-end. If offline for months, create only the current snapshot. Avoid duplicate copies on repeated launches.

Verify a new copy before pruning older automatic copies for that profile. Never delete manual copies or unrelated files. On unavailable or full storage, preserve older copies and report the failure. Test restore without replacing a valid current profile until verified. A backup may require the password used when made. Specify behavior for disabled backups and a moved or missing folder.

### 7.04 categories

Start with just 3–4 common categories total and 3–4 subcategories in each, covering income and expenses. Proposed editable seed: Income (Salary, Gifts, Interest), Food (Groceries, Dining, Delivery), Home (Rent, Utilities, Supplies), Transport (Transit, Taxi, Fuel). Allow creation, editing and removal at both levels in Settings. Archive referenced items and preserve historical links across statement and plans. Exclude archived choices from new suggestions. A renamed subcategory must retain its history. Different parents can each have an Other child without collisions.

### 7.05 statement

Build a dense desktop table with create, edit, delete, duplicate, undo, search including comments, filters, sorting, single month or arbitrary period, and user tags in comments. Offer dependent suggestions by type and parent. Tab advances to the next empty editable cell. Enter validates, commits the current row and starts a new one. Keep visual breathing room and spare blank grid cells at the bottom. Blank placeholders never create transactions. Preserve keyboard focus and show row-level errors without losing input.

Required fields are income or expense, complete calendar date, category, subcategory and positive amount. Default currency to the selected display currency and allow override. Account reference and comment are optional. A link never posts to an account. Refunds are separate income rows. A mixed purchase requires two independent rows. No separate transfer type, internal transfers, automatic drafts, scheduled recurring entries, receipt photos or split editor. Test edits, deletion and undo under active filters, duplicate rows with new IDs, identical month names in different years and refund totals.

### 7.06 accounts

Five types: debit, savings including deposits, brokerage, crypto and credit. Each monetary account has one native currency. Only credit may have a negative balance. Actual debt subtracts from net worth exactly once. An unused credit limit never contributes. Holdings accounts accept asset quantities rather than a manually entered portfolio total.

Allow manual date selection, backdating and corrections. At most one cash balance observation per account per calendar day. A replacement on the same day supersedes the previous entry. No synthetic observations for missing dates. On date D use the latest observation on or before D. Before the first one the balance is unknown. Recompute affected periods through the next actual observation. Never create income or expense from a correction.

Show total and per-account value, type icons, share, absolute and percentage change for selectable periods such as week, month and year. Include an allocation pie and switchable total/account time series. Default to a line chart. Offer candlesticks only for intervals with enough genuine observations, using chronological open/high/low/close. No fabricated intraday data. Proposed chart policy: show debt separately from positive asset slices, label denominators, and show unavailable percentages on zero or misleading baselines. A move from 100 to 110 shows +10 and +10%.

### 7.07 holdings

Brokerage and crypto positions track instrument identity, dated quantities, quote currency, price, source, quote date and valuation. Use dated quantities for historical views. Support MOEX shares, federal government bonds, funds, supported tokens and custom assets with manual prices. Allow asset lookup and manual fallback. No trade ledger, cost basis, tax engine or realized return accounting. A valuation change is not investment income.

Normalize price units before multiplying quantity by unit price. Distinguish individual shares from lots and percent-of-face bond quotations from cash prices. Specify nominal value, accrued interest and pricing convention before supporting a bond calculation. Mark unsupported or stale prices visibly. Test fractional quantities, manual prices, zero holdings, unknown instruments and provider outages.

### 7.08 currencies

Support RUB, USD, EUR, JPY, CNY, GBP, TRY, KZT, BYN and AED. Distinguish immutable accounting base, reversible display selection and object-native currency. One top-level selector changes views and entry defaults without rewriting history. Before saving show original, conversion, base equivalent, rate source and effective date. Allow a manually corrected rate. Persist those facts.

Use official Bank of Russia rates effective on transaction date unless manually overridden. Normalize published nominal units and directions. With RUB per one source unit S and RUB per one target unit T, convert amount A as A × S / T. RUB has unit rate 1. Historical reports use dated conversions with applicable overrides. Distinguish unavailable from zero. Do not invent a rate or silently use future data. With no network offer the latest cached rate no later than the requested date, show its age and allow manual entry. If none exists, request a rate or mark a pending/incomplete result. No silent partial totals.

Cash entered in another currency must preview conversion to account currency. Revalue balances and holdings using valuation-date prices without posting statement activity. Plans retain their selected currency. Compare actuals in that currency using transaction-date rates. Freeze a base equivalent for a plan using the rate available at save time. When copying a plan retain native values and refresh base equivalents. Never repeatedly convert rounded display values.

### 7.09 planning

Navigate by month and year including future periods. Create a blank plan, copy the previous plan, or copy previous actuals. Treat copies as independent snapshots. Never roll unused limits into another month. Editable allocation percentages normally inherit from the previous month independently of copied amounts.

Plan income and expenses by category with optional subcategory detail. Allow an overall limit without filling every child. Proposed UX: expanding a row exposes child amounts and a remaining unallocated figure. Children consume the parent limit, never add to it. Call out over-allocation at editing time. A missing limit differs from an intentional zero. Display plan vs actual side by side, charts and breakdown by category and subcategory, shares and monthly totals.

Close a month automatically on the first day of the next month, including across a year boundary or after reopening later. Allow edits after a warning, recalculate affected reports and preserve existing copied plans. Budget overrun alerts appear only on Home. Do not block real expenses or automatically reassign budgets.

### 7.10 budget-summary

Actual delta = actual income minus actual expenses. Planned delta is a comparison only. Let the user assign editable monthly percentages to destination accounts. A complete allocation requires exactly 100%. A proposed default allows incomplete drafts but disables final recommendations until valid. For each account recommend max(0, actual delta) × share / 100. Always show zero amounts on a deficit. Display only suggested amounts. Never transfer money, create postings or adjust account history. Unspent funds already affect actual delta.

Show current capital and separately compute months of coverage using only accounts chosen for the reserve. Primary coverage = selected capital at the relevant date / selected month's actual expenses. Secondary coverage = selected capital / average monthly expenses across the last three closed months. A zero denominator displays “No expenses”. With less history show the count of available closed months and hide the average if none, as a proposed default. Do not count untracked months as observed zero-spend months. Show an incomplete result when required values are missing.

### 7.11 market-data

Provider candidates: Bank of Russia for official currency rates, key rate and metal prices, MOEX ISS for market prices and IMOEX, CoinPaprika for crypto. These choices do not guarantee commercial display rights, global access, availability, rate limits, real-time feeds or stable endpoints. Check redistribution and derived-data terms, supported symbols, quote semantics and authorization before public release. Do not ship a shared developer secret. Keep fetching optional, disable-able and directly client-initiated. The budget works without providers.

Prefer broad requests where feasible to avoid disclosing holdings. Never transmit account quantities, balances, statement rows, filenames or credentials to quote providers. Explain that a provider can still observe network metadata and requested symbols. Cache locally with provider, instrument ID, quote currency, effective and retrieval times, units, delay and freshness. Respect rate limits, timeouts, cancellation, invalid payloads and backoff. Warn on stale or partial data. Do not replace valid cached values with failed responses.

Primary canvas crypto candidates: BTC, ETH, GRAM, USDT, BNB, SOL, XRP, TRX and DOGE. Earlier discussion also mentioned USDC and TON. Keep this discrepancy visible. Do not assume GRAM equals TON. Verify token identity, network and provider IDs before enabling assets. The exact release roster remains open. Generic custom assets must still work.

### 7.12 dashboard

Use a fixed desktop layout at MVP. Lead with capital, period change, current-month spending, planning status and actionable attention items. Warn on exceeded limits only here. Separately display the central bank key rate, IMOEX, USD and other relevant currency and precious metal prices. Include distinct MOEX equity and crypto heatmaps. Label value, period, source and freshness. Provide keyboard-accessible alternatives to color and hover. Handle unavailable feeds and missing data without hiding personal totals. No placeholder prices passed off as current.

### 7.13 personalization

Six destinations: Home, Statement, Accounts, Planning, AI Chat, Settings. Keep navigation and layout fixed across profiles at MVP. Change visual tokens per profile. Support all five themes at first product release: Light, Dark, Y2K (early-2000s visual cues), Premium (gold and deliberate ornament), Cosmos (true #000 background with sparse stars and minimal glow). Define semantic colors, typography, spacing, focus, borders, chart series, positive/negative states, selection and error styling for each. Preserve contrast, readable monetary columns, keyboard access, reduced motion and legible empty/error/loading/offline states. Do not rely on color alone.

Settings must cover profile and password, display currency, categories, backup location and toggle, import/export, market refresh preferences, AI connection and data permissions, style and support reminders. All remain planned at B0. A user's theme must not leak into another profile.

### 7.14 data-exchange

Import from Settings via strict prepared XLSX and CSV templates. Provide a downloadable sample, documented required columns, encoding, separator, date and decimal conventions, currency and account resolution. User prepares data. Do not infer arbitrary workbooks, formulas, ODS layouts or bank exports. Proposed v1 columns: type,date,category,subcategory,amount,currency,account,comment. Document optional fields and defaults consistently with Statement. Reject ambiguous category/account matching. Validate, preview, highlight errors and possible duplicates, allow cancellation and avoid silent partial imports. Use the same validations as direct entry. Re-import must not silently double totals.

Export human-readable financial data to XLSX. Define sheets covering statement, actuals and plans, dated account values, currency context and summary. Warn clearly that exported files are outside encrypted profile protection. Exclude keys, private configuration and AI credentials. Treat untrusted cell text as data. Avoid executing formulas, macros or external links. Test Unicode, malformed input, oversize documents, cancellation and formula-like comments.

### 7.15 ai-assistant

Include AI in M1. Offer a local LLM endpoint and an optional external provider with the user's own key. Include setup and key provisioning instructions before releasing each integration. No shared service key or mandatory account. AI Chat replaces the section sidebar with conversations and provides Back. Isolate conversations by profile. Allow current quote and market metric requests through bounded tools.

Use granular field/group permissions for name, birth date, currency, general financial fields, categories, accounts, holdings, plans, individual transactions, comments and calculated data. Default to minimal disclosure. Show what will leave the machine and to which provider. Enforce permission checks in application code for each request, including history, tools, summaries and derived values. Never include passwords, keys, the raw profile or unrelated fields. Treat model output and imported text as untrusted. A system prompt alone cannot enforce permissions.

AI may analyze, explain and prepare changes. Show an exact before/after preview, impacted records and any consequences. Require explicit user confirmation for that proposal. Revalidate permissions, data version and business rules at apply time. Reject stale proposals, cancellation and cross-profile edits without mutation. No silent writes, arbitrary shell access or unrestricted file access. Keep app-user confirmations separate from developer Git review. Document credential storage and chat retention as design decisions pending review.

### 7.16 support

Optional contributions are included in M1 to support launch. No subscriptions or paid feature gates. Use themed, non-blocking Home placement and an additional Planning footer only when actual delta is positive and higher than the previous month's actual delta. Suppress that conditional placement if comparison data is missing. No unsolicited modal, notification or external transmission of financial state. Allow disabling reminders in Settings with a simple confirmation initiated by the user. Honor the preference in every placement. Payment destination and provider remain undecided. Never invent a payment URL.

## 8. Portable profile and safety specification | document now, review before implementation

### Proposed logical model

- Public filename, format version and opaque structural fields may be observable. No public display name or balances. A public login in the filename is optional identifying metadata, never a key. The only necessary user inputs on another trusted machine are a compatible app, the profile file and its password.
- One primary UTF-8 JSON container. Binary fields use Base64. Below is a schematic, not a valid encrypted fixture or a finalized cryptographic standard.

~~~json
{
  "header": {
    "version": 1,
    "salt": "<base64>",
    "key_nonce": "<base64>",
    "data_nonce": "<base64>",
    "encrypted_key": "<base64 wrapped DEK and tag>"
  },
  "payload": "<base64 ciphertext and tag>"
}
~~~

Specify a version mapping that pins algorithm identifiers, input encoding and KDF parameters across platforms. Do not silently change them with library defaults. For v1 the agreed direction is Argon2id deriving a 32-byte key encryption key (KEK) from the entered password and fresh 16-byte random salt. Use a random independent 32-byte data encryption key (DEK). Use XChaCha20-Poly1305 authenticated encryption for key wrapping and payload, separate fresh 24-byte nonces for each encryption and combined 16-byte authentication tags. Use maintained reviewed libraries and OS cryptographic randomness. No homemade cryptography. Never persist plaintext keys, plaintext password or a standalone password verifier. Keep sensitive buffers short-lived.

Specify authenticated metadata, deterministic associated-data encoding and domain separation for key wrapping vs payload. Keep mutable wrapping fields out of payload authentication dependencies so password rotation can rewrap the DEK without rewriting unchanged payload ciphertext. Fresh salt and wrapping nonce on password change. Fresh data nonce for every payload encryption. Require specialist review, interoperability fixtures and a vetted end-to-end design before shipping. Select KDF costs by measurement on supported hardware and freeze them before any real v1 files. No security guarantees based solely on file extension or UI retry limits.

Threats: copied files can be guessed offline. Require a strong password policy decision before implementation. Early 8–64 plus digit/symbol and a later longer-password recommendation were never reconciled. Do not enshrine either automatically. No server reset, secret backdoor, hardware binding, compulsory keyfile or promised recovery. Older copies still accept their earlier passwords. Rewrapping cannot revoke a stolen DEK. Distinguish compromise recovery from routine password rotation. A compromised OS, an unlocked session and rollback to a valid old file have different risks. State these limits.

Read defensively with size, nesting, field, length, supported-version and resource checks. On authentication failure offer a neutral wrong-password-or-damaged-file message. Never replace input on failure. Plan safe same-filesystem temporary encrypted writes, verification, flush and platform-appropriate replacement. Detect concurrent writers. Preserve the last valid file through power loss or failed migration. Define cleanup of temporary data, backup identity, migration rollback, portable paths, permissions, redaction and single-writer semantics. Avoid persistent plaintext caches, debug snapshots and sensitive crash logs. Test whole-file save performance before expanding scope.

### Encrypted payload contract

Document a versioned data dictionary covering required/optional fields, relationships, units, ownership, validation and migration. Names below guide the design. Stable IDs survive renames. Do not create dual mutable sources of financial truth.

| Record | Contents |
|---|---|
| Profile | id (UUID, independent from salt), name, birth_date, currency (base ISO code), created_at, updated_at. |
| gen_info | category (financial band), balance (derived), spending and income category trees with stable IDs, parent/type and archive state. Use income and updated_at consistently. |
| statement | IDs, type, full date, category/subcategory IDs, original money, stored conversion facts, optional account ID, comment and searchable tags. |
| accounts | ID, name, type, native currency, dated snapshots, reserve selection, dated asset quantities for holding accounts. |
| assets and quotes | Stable provider or custom identity, network where relevant, unit convention, quantity, prices, rates, dates, provenance and manual overrides. |
| plans | Year-month, currency, target amounts by ID, source metadata, saved base equivalents, per-month account shares, close status and corrections. |
| calculations | Rebuildable cached aggregates only. Invalidate after source changes. |
| settings | Display currency, theme, backup preferences, permissions, support toggle, provider preferences. Revalidate device-specific paths and credentials after transfer. |
| AI state | Profile-bound conversations if retained, consent scope and proposal state. Never silently replay a queued mutation. |

The canvas suggests USD wealth bands separated at 100, 500, 1,000, 5,000, 10,000, 50,000, 100,000, 1,000,000, 10,000,000 and 100,000,000, with an open upper band. Keep this concept distinct from transaction categories. Its purpose, calculation basis, negative values, date and exact boundaries need confirmation. Never use it for pricing or external targeting.

Use unambiguous calendar dates and year-month keys for budgets. Use timestamps with offsets for events. Propose explicit profile time-zone behavior for travelers and close boundaries. Separate dates from instants. Define supported precision for fiat, quotes and tokens. Use checked arithmetic, currency-aware minor units and explicit rounding. As a proposed deterministic allocation rule, floor unrounded positive shares to minor units and assign leftover units by largest fractional remainder with a stable ID tie break. Verify the displayed total equals the distributable amount.

## 9. Cross-capability acceptance examples

Turn these into named scenarios in the owning changes. Link related changes instead of duplicating calculations. All example values are synthetic. These are future product checks, not evidence of passing B0 tests.

| ID | Setup and action | Observable result |
|---|---|---|
| A01 | Record a linked expense of 500 against a manual balance of 10,000. | Expense total rises by 500. Balance remains 10,000. |
| A02 | Correct 100,000 to 10,000 on the same day. Add no observation tomorrow. | One observation of 10,000. No artificial loss or new row tomorrow. |
| A03 | Day 1 balance 10, day 5 balance 40. Insert 20 for day 3. | Day 2 reads 10, day 4 reads 20, day 5 reads 40. No inferred statement entries. |
| A04 | Record shoes for 5,000 and a refund next month. | Original expense stays. Refund is income on refund date. |
| A05 | Actual income 50,000, expenses 38,000, allocation 35/25/20/0/10/10. | Recommend 4,200 / 3,000 / 2,400 / 0 / 1,200 / 1,200. No transfers. |
| A06 | Expenses exceed income despite a positive plan. | All top-ups are zero. A 99% draft cannot finalize. |
| A07 | Food limit 10,000 with children 4,000, 3,000 and 1,000. Spend 8,000. | Parent remains 10,000, unallocated 2,000. No 2,000 carryover next month. |
| A08 | Spend 6,000 on a 5,000 plan. | Expense remains valid. Overrun warning appears only on Home. |
| A09 | Close January on February 1. Correct January after warning. | January totals refresh. February's copied plan remains independent. |
| A10 | Reserve 120,000. Closed expenses 30,000 / 40,000 / 50,000. Select the last month. | Primary 2.4 months, secondary 3 months. Zero denominator shows No expenses. |
| A11 | RUB base. Buy USD 100 at RUB 90. USD 1,000 account revalues at RUB 95. | Historical expense remains RUB 9,000. Account becomes RUB 95,000. RUB 5,000 change is absent from income. |
| A12 | Base to display to base, then enter a manually rated transaction offline. | Original values unchanged by switching. New row retains manual rate and effective date. |
| A13 | Assets 100,000, debt 12,000, credit limit 80,000. | Net worth 88,000. No credit limit inclusion or second subtraction. |
| A14 | Rename a referenced subcategory, archive it and create another with the same label. | Historical totals remain bound to the original ID. |
| A15 | Move a closed Windows profile to Linux. Change password and restore an earlier backup separately. | New password opens the current file. Original password opens the earlier copy. Wrong credentials do not overwrite anything. |
| A16 | Four consecutive monthly saves with an unrelated manual backup. | Latest three monthly automatic copies remain. Manual copy survives. Failed replacement never prunes the last good backup. |
| A17 | Deny AI access to transaction comments. Reject an edit. | Inspect a synthetic outbound request for absence of comments. No account or transaction mutation. |
| A18 | Switch profiles while a proposal or quote request is in flight. | No previous-profile mutation or private conversation appears in the new profile. |
| A19 | Current actual delta 500 after 200, then disable support reminders. | Conditional planning banner was eligible. All reminders disappear after confirmation. |
| A20 | Import a malformed row, cancel preview, then export valid data. | Cancellation leaves state unchanged. Export excludes secrets and warns about plaintext. |
| A21 | Disable network with no usable quote for a holding. | Other features remain usable. Incomplete capital is marked. No synthetic zero price. |
| A22 | Switch between all five themes and navigate Statement using only the keyboard. | No displaced blocks. Focus, negative values and warnings remain readable. |

## 10. Owner decision ledger | preserve the twenty final answers

Copy these IDs into traceability.md. Seed durable memory with concise rationale and links. Link each to actual requirement titles and scenarios after generation.

| ID | Binding outcome | Primary capability |
|---|---|---|
| Q01 | Warn before closed-month edits and recalculate. | planning |
| Q02 | Reserve accounts are individually selectable independently from total capital. | budget-summary |
| Q03 | Average uses three closed months. Handle zero expenses explicitly. | budget-summary |
| Q04 | Start small with 3–4 editable categories and 3–4 children each. | categories |
| Q05 | Archive referenced categories to preserve history. | categories |
| Q06 | Holdings, current valuation and capital history only. | holdings |
| Q07 | Custom assets with manual prices are allowed. | holdings |
| Q08 | Subtract actual credit debt once and exclude available limits. | accounts |
| Q09 | No recurring entries or automated drafts. Salaries, rents and subscriptions can change. | statement |
| Q10 | No unused-limit carryover. The delta already reflects savings. | planning |
| Q11 | Monthly encrypted backups, three-month retention, configurable off. | backups |
| Q12 | Manual logout and logout on close. No idle or OS-lock automatic logout. | profiles |
| Q13 | Settings imports prepared XLSX and CSV only. No universal mapping or direct ODS import. | data-exchange |
| Q14 | XLSX export. | data-exchange |
| Q15 | Fixed MVP layout. Visual styling through themes. | personalization |
| Q16 | Ship all five themes together. | personalization |
| Q17 | AI analysis and previewed edits only with confirmation. | ai-assistant |
| Q18 | AI belongs to M1. | ai-assistant |
| Q19 | Voluntary support belongs to M1 from launch. | support |
| Q20 | Windows and Linux with Arch and Ubuntu priority. | desktop-shell |

## 11. Delivery sequence and unresolved decisions

Propose internal milestones in roadmap.md. Each depends on verified behavior from the prior slices. Internal sequencing does not shrink the public MVP.

1. B0 shell, tests, project rules, memory and full proposed English specifications. **Only implementation authorized by this file.**
2. M1a domain primitives, safe profiles, sessions, settings foundation and backup recovery.
3. M1b categories, keyboard statement, manual account snapshots and tested currency conversion.
4. M1c planning, monthly closure, summary, allocation and reserve metrics.
5. M1d holdings, market adapters, dashboard and template data exchange.
6. M1e complete five-theme coverage, AI controls and chat, support banners and cross-platform release checks. Design tokens and privacy boundaries must be planned earlier.
7. Possible later work: layout customization, theme editor, mobile client, trade ledger and investment performance, additional import adapters. Do not reintroduce explicitly rejected features as promised roadmap items.

Open decisions to track with affected milestone, recommendation and verification owner: open-source license, release identity and signing, UI locales, profile calendar/time-zone policy, password policy and KDF calibration, precise encryption format review, optional financial-band semantics, backup location portability, quote-provider legal terms and coverage, crypto IDs, bond valuation, edit/undo limits, chat retention and key storage, first supported models, donation destination. No item here justifies suppressing the corresponding specification. Document unresolved details explicitly.

## 12. Acceptance of this bootstrap and handoff

### Required B0 scenario coverage

Write these as independent requirements and scenarios under openspec/changes/bootstrap-desktop-shell/specs/desktop-shell/spec.md. Associate Q20 with this change. Cover Windows, Arch Linux and Ubuntu as named targets, even when only one host is available.

| ID | Trigger | Expected observation |
|---|---|---|
| B01 | Launch the documented desktop command after setup. | One native CheapApp window appears. The local document loads successfully and React mounts an empty main element. |
| B02 | Resize the client area, minimize and restore. | The neutral background fills the client area. No scrolling, template content or feature UI appears. |
| B03 | Start the built binary without a running development server or internet connection. | The local assets load and the same blank window opens. |
| B04 | Close the only window. | The app exits normally without writing a user profile or leaving a hidden app process. |
| B05 | Run the blank-root regression test with a missing mount or visible child in a test fixture. | The assertion distinguishes failed rendering or visible starter content from intentional blankness. |

### Verify the actual shell

- Confirm reproducible dependency resolution. After generating application lockfiles, verify clean npm installation and locked Rust resolution. Record exact commands and outcomes. Run frontend type checks, lint, blank-root tests and production build. Run Rust formatting checks, cargo check, applicable tests and Clippy if available against src-tauri/Cargo.toml. Distinguish zero discovered tests from meaningful coverage.
- Run the Tauri development shell on the available graphical host. Inspect the actual native client area, confirm the document loaded, React mounted the empty main element and there are no console errors or crashes. Resize and close it. Stop only processes you started.
- Build the desktop binary, stop Vite and launch the built binary independently. Confirm exactly one blank native window, no development server requirement, no profile creation, no external data calls by application code and ordinary exit. Record evidence such as a local screenshot and a DOM assertion or equivalent. Avoid capturing unrelated windows or personal data. Headless build alone does not establish a successful visible launch.
- For each target record passed, failed or not run, with reason. If a native test cannot run, preserve a manual checklist and classify native verification as pending. Do not mark B0 fully verified based on browser tests.

### Verify documentation

- Check the 6 core project documents plus traceability, 5 memory files, root files, rules, config, B0 and all 16 M1 proposed capabilities. Verify headings, path case, cross-links and task syntax on case-sensitive filesystems. No empty skeleton specs, generic copy-paste designs, broken placeholders or invented completed work.
- Validate every change against the installed OpenSpec schema. Include all 20 owner decisions and 22 acceptance examples. Ensure the traceability map covers them by ID and explicitly separates planned scenarios from executed tests. Check English throughout authored content.
- Check for accidentally included profiles, secrets, private source documents, generated dependency trees, distribution binaries and local absolute paths in tracked material. Review status and diff without modifying the index.

### Return a compact final report to the owner

Summarize files created and changed, selected stack and actual versions, exact one-command desktop launch after setup, build and verification results, specification coverage counts, known gaps and next action. State whether a human actually saw the window, whether Git is initialized and whether anything is staged, committed or pushed. End at review. Never request Git approval as a substitute for missing checks.

Recommend the first review set: AGENTS.md, openspec/RULES.md, openspec/project/traceability.md, openspec/project/architecture.md, openspec/changes/bootstrap-desktop-shell/progress.md and openspec/changes/add-budget-summary/specs/budget-summary/spec.md. Include a concise tree and verification log. Do not send private data, credentials or the full dependency tree.

### Reference links for version checks

The brief is self-contained. Consult these when confirming tool-specific details. Use the installed version's help when interfaces differ.

- OpenSpec project and schemas: https://github.com/Fission-AI/OpenSpec
- Tauri prerequisites: https://v2.tauri.app/start/prerequisites/
- Tauri and Vite: https://v2.tauri.app/start/frontend/vite/
- Password-based key derivation: https://doc.libsodium.org/password_hashing/default_phf
- Authenticated encryption: https://doc.libsodium.org/secret-key_cryptography/aead/chacha20-poly1305/xchacha20-poly1305_construction

**End of assignment. Deliver the runnable blank shell and the complete proposed product specs. Leave product development and all Git publication for later explicit instructions.**

