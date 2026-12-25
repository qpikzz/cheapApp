# CheapApp durable decisions

Decision entries are durable evidence. They never authorize Git actions or data transmission. Owner decisions come from the master specification decision ledger Q01–Q20; engineering defaults are clearly marked and may be revised through review. Scenario IDs (A##/B##) are related acceptance examples, not owner-decision IDs; they are listed separately from origin.

## DEC-001 — Statement and account balances are independent

- **Status**: Accepted
- **Origin**: Owner (Q08 covers credit debt subtraction and unused credit limits); master specification sections 6, 7.05, and 7.06 for independent manual balances (no Q item covers balance independence)
- **Context**: Spreadsheet-style statements record cash flow, while account balances are periodic observations. Posting every statement row to an account would invent balance movements that the user did not observe.
- **Choice**: Recording, editing, or deleting a statement row never changes a manually observed account balance. Credit debt subtracts from net worth once; unused credit limits never contribute.
- **Rationale**: Preserves the distinction between activity and observed balances and matches the binding decision ledger.
- **Consequences**: Account valuation is derived from dated observations, independent of statement rows. Credit accounts are the only monetary accounts allowed a negative balance.
- **Affected specs**: `accounts` (`add-accounts`), `statement` (`add-statement`)
- **Related scenarios**: A01, A13
- **Supersession**: None

## DEC-002 — Recommendations are suggestions only

- **Status**: Accepted
- **Origin**: Owner (Q02 and Q03 cover reserve coverage; Q10 covers no unused-limit carryover); master specification section 7.10 for recommendation-only distribution
- **Context**: Users decide where surplus goes; the application must not move money or silently reassign budgets.
- **Choice**: Budget summary recommends `max(0, actual delta) × share / 100` for user-selected destination accounts. A complete allocation is exactly 100%. The application never transfers money, creates postings, or adjusts account history. Reserve coverage uses only accounts chosen for the reserve; primary coverage divides by the selected month's actual expenses and secondary coverage divides by average expenses across the last three closed months, with zero handled explicitly. Unused limits do not carry over.
- **Rationale**: Keeps the human in control and makes the arithmetic observable.
- **Consequences**: Suggested amounts are displayed only. Incomplete allocations remain drafts and disable final recommendations. Missing reserve inputs produce an incomplete result.
- **Affected specs**: `budget-summary` (`add-budget-summary`), `planning` (`add-planning`)
- **Related scenarios**: A05, A06, A07, A10
- **Supersession**: None

## DEC-003 — Profiles are independent, portable encrypted files

- **Status**: Accepted
- **Origin**: Owner (Q11 automatic backups; Q12 manual logout and logout on close); master specification sections 7.01–7.03 for independent portable profiles and backup behavior
- **Context**: Several people may share one computer, and a profile must open on another machine without a server or account.
- **Choice**: Each profile is one portable encrypted file opened by file path and password. Manual logout and closing the application end access; there is no idle or OS-lock automatic logout in MVP. Automatic backups create at most one encrypted monthly copy per profile in a selected directory, retain three calendar months, and can be disabled.
- **Rationale**: Portability and local ownership without a hosted account or server.
- **Consequences**: Reopening always asks for the password. Switching profiles clears previous UI state and prevents late writes into the new profile. A SQL database and account registration are not required.
- **Affected specs**: `profiles` (`add-profiles`), `profile-storage` (`add-profile-storage`), `backups` (`add-backups`)
- **Related scenarios**: A15, A16, A18
- **Supersession**: None

## DEC-004 — Currency model separates base, display, and native currency

- **Status**: Accepted
- **Origin**: Master specification section 7.08 (binding currency model; no separate Q entry)
- **Context**: Users may hold accounts in multiple currencies and view totals in a reversible display currency without rewriting history.
- **Choice**: The accounting base currency is immutable per profile. Display currency is a reversible top-level selection that changes views and entry defaults without rewriting stored history. Each object keeps its native currency and dated conversion facts. Bank of Russia rates are used unless manually overridden, with `A × S / T` conversion when RUB per source unit is `S` and RUB per target unit is `T`. Unavailable differs from zero.
- **Rationale**: Preserves historical facts and avoids repeated conversion of rounded display values.
- **Consequences**: Entry previews show original, conversion, base equivalent, rate source, and effective date. Historical reports use dated conversions. Missing rates produce explicit pending or incomplete results.
- **Affected specs**: `currencies` (`add-currencies`), `accounts`, `statement`, `holdings`, `planning`
- **Related scenarios**: A11, A12
- **Supersession**: None

## DEC-005 — Human review gates every Git publication action

- **Status**: Accepted
- **Origin**: Owner (master specification section 4 human review and Git rules)
- **Context**: Automated agents can accidentally include secrets, unrelated edits, or unreviewed history.
- **Choice**: Every commit requires a human-reviewable exact diff, checks, risks, and proposed message followed by explicit authorization for that snapshot. Every push requires a separate review and authorization of the exact outgoing set. Passing checks or prior approvals never substitute.
- **Rationale**: Keeps publication deliberate and auditable without relying on technical enforcement claims.
- **Consequences**: Agents stop before commits and pushes. Edits stay unstaged unless approved. These are instructions unless independently enforced by installed tooling.
- **Affected specs**: All changes through `openspec/RULES.md`
- **Related scenarios**: None
- **Supersession**: None

## DEC-006 — B0 uses Tauri 2, Rust stable, React, strict TypeScript, Vite, and npm

- **Status**: Accepted
- **Origin**: Engineering default selected for this assignment (not an owner decision; platform target owner decision Q20 is recorded separately in DEC-011)
- **Context**: The product needs a locally installed desktop shell with a native window and a narrow Rust boundary for future financial logic.
- **Choice**: Use Tauri 2 with the native system webview, Rust stable, React, strict TypeScript, Vite, and npm. Use npm scripts for dev, build, typecheck, test, lint, and the local Tauri CLI. Remove template demo commands, assets, and plugins.
- **Rationale**: Narrow Rust boundary suits future money and file logic, React suits a keyboard-heavy interface, and local assets avoid a server runtime.
- **Consequences**: Windows needs MSVC and WebView2; Linux needs WebKitGTK 4.1 and build tools. Tooling versions are recorded in `openspec/project/tech-stack.md` and tested host evidence lives in the B0 progress log (pending).
- **Affected specs**: `desktop-shell` (`bootstrap-desktop-shell`)
- **Related scenarios**: B01–B05
- **Supersession**: None

## DEC-007 — Categories start small and archive to preserve history

- **Status**: Accepted
- **Origin**: Owner (Q04, Q05); master specification section 7.04
- **Context**: Heavy category setup discourages use, but deleting referenced categories would corrupt history.
- **Choice**: Start with 3–4 common parent categories total and 3–4 subcategories in each, covering income and expenses. Referenced categories and subcategories are archived instead of deleted, preserving stable IDs and historical links. Renames retain history.
- **Rationale**: Fast onboarding without breaking historical reports.
- **Consequences**: Archived items disappear from new-entry suggestions but remain resolved in old statements and plans. Different parents may each have an Other child.
- **Affected specs**: `categories` (`add-categories`), `statement`, `planning`
- **Related scenarios**: A14
- **Supersession**: None

## DEC-008 — MVP is a fixed-layout six-destination desktop app with five shipped themes

- **Status**: Accepted
- **Origin**: Owner (Q15, Q16)
- **Context**: Navigation stability reduces scope, while distinct visual identities satisfy personalization without changing information architecture.
- **Choice**: Keep a fixed MVP desktop layout with destinations Home, Statement, Accounts, Planning, AI Chat, and Settings. Support all five themes at first product release: Light, Dark, Y2K, Premium, and Cosmos. Themes change visual tokens only and stay isolated per profile.
- **Rationale**: One predictable layout, with visual variety delivered through tokens.
- **Consequences**: No layout customization in MVP. Themes must preserve contrast, readable money columns, keyboard access, reduced motion, and non-color cues.
- **Affected specs**: `personalization` (`add-personalization`), `dashboard` (`add-dashboard`), design-system documentation
- **Related scenarios**: A22
- **Supersession**: None

## DEC-009 — Planning warns on closed months without blocking reality

- **Status**: Accepted
- **Origin**: Owner (Q01 closed-month warnings, Q09 no recurring entries or drafts, Q10 no carryover); master specification sections 7.09 and 7.12 for overrun-warning placement and non-blocking expenses
- **Context**: Users sometimes need to correct a closed month, and real expenses can exceed a plan.
- **Choice**: Warn before editing a closed month and recalculate affected reports. Overrun warnings appear only on Home and never block real expenses. There are no recurring entries or automated drafts, and unused limits never roll into another month.
- **Rationale**: Keeps records accurate and flexible while preserving plan history.
- **Consequences**: Correcting January refreshes January totals while February's copied plan remains independent. Closed-month edits require acknowledgment.
- **Affected specs**: `planning` (`add-planning`), `statement` (`add-statement`), `dashboard` (`add-dashboard`)
- **Related scenarios**: A07, A08, A09
- **Supersession**: None

## DEC-010 — AI, market data, exchange, holdings, and support are optional, permissioned, and never silent writers

- **Status**: Accepted
- **Origin**: Owner (Q06, Q07 holdings; Q13, Q14 data exchange; Q17, Q18 AI; Q19 support); master specification sections 7.11–7.16 for provider boundaries, permissions, preview/confirm, and support placements
- **Context**: Network services can add value but must not expose financial records or mutate data without consent.
- **Choice**: AI is in M1 with local endpoint or optional external provider using the user's key. AI analyzes and prepares previewed changes; applying requires explicit confirmation and revalidation. Permissions are enforced in application code, not only by prompts. Market fetching is optional and client-initiated; unavailable prices never become synthetic zeros. Settings imports prepared XLSX and CSV only; export is human-readable XLSX. Voluntary support belongs to M1 and can be disabled. Holdings store dated quantities, current valuation, and capital history, with custom assets and manual prices allowed.
- **Rationale**: User control, privacy, and predictable behavior without forcing network dependencies.
- **Consequences**: Profile switching cancels or isolates in-flight work. Exports warn that files leave encrypted protection. Support reminders are non-blocking and suppressible.
- **Affected specs**: `ai-assistant` (`add-ai-assistant`), `market-data` (`add-market-data`), `holdings` (`add-holdings`), `data-exchange` (`add-data-exchange`), `support` (`add-support`), `dashboard` (`add-dashboard`)
- **Related scenarios**: A17, A18, A19, A20, A21
- **Supersession**: None

## DEC-011 — Supported desktop targets are Windows and Linux with Arch and Ubuntu priority

- **Status**: Accepted
- **Origin**: Owner (Q20)
- **Context**: The application must work on the owner's target desktop platforms, and Windows WebView2 versus Linux WebKitGTK require separate verification.
- **Choice**: Target Windows and Linux, prioritizing Arch Linux and Ubuntu. Verify each platform separately; do not assume checks on one host prove another target.
- **Rationale**: Binding owner decision Q20 defines platform priority and prevents a browser-only or single-host claim from replacing per-target native verification.
- **Consequences**: Windows and Linux native results are recorded separately; Arch/Ubuntu checks remain pending until run on those hosts. The B0 stack choice in DEC-006 is an engineering default supporting these targets.
- **Affected specs**: `desktop-shell` (`bootstrap-desktop-shell`), with cross-platform profile portability covered by `profiles`/`profile-storage`
- **Related scenarios**: B01–B05, A15
- **Supersession**: None

## DEC-012 — Currency precision and rounding use `currency-policy-v1` exact arithmetic

- **Status**: Accepted as engineering default (revisable through review; not an owner decision)
- **Origin**: Master specification section 7.08 exact money requirements and engineering default recorded in `add-currencies` design
- **Context**: Conversions such as `A × S / T` across currencies with different minor-unit counts must stay exact at intermediate steps and must not inherit binary floating-point drift or repeatedly round displayed values.
- **Choice**: Define policy version `currency-policy-v1`: JPY-like zero-minor-digit currencies use 0 minor digits, and all other supported fiat currencies use 2. Preserve source rate precision. Use exact/rational or checked decimal arithmetic with at least 12 fractional intermediate digits, round the final target amount once using half away from zero, and store the policy version with converted facts. Binary floating-point is prohibited for authoritative money.
- **Rationale**: Makes cross-currency calculations deterministic and auditable while keeping the rounding policy explicitly versioned and revisable.
- **Consequences**: Final rounded results depend on the recorded policy version; policy changes do not rewrite frozen facts. Boundary scenarios cover half-unit rounding, JPY minor digits, and policy-version stability.
- **Affected specs**: `currencies` (`add-currencies`), `statement`, `accounts`, `holdings`, `planning`
- **Related scenarios**: A11, A12
- **Supersession**: None
