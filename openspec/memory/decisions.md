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
- **Choice**: Budget summary recommends `max(0, actual delta) × share / 100` for user-selected destination accounts. A complete allocation is exactly 100%. The application never transfers money, creates postings, or adjusts account history. Reserve coverage uses only accounts chosen for the reserve; primary coverage divides by the selected month's actual expenses and secondary coverage divides by average expenses for the three calendar months ending at the accepted selected-period anchor in DEC-014: the selected month if closed, otherwise the most recent closed month before it. Zero is handled explicitly. Pending income alone does not invalidate complete coverage; pending selected-month expenses make primary incomplete with known reserves visible; pending historical-window expenses make only secondary incomplete; unavailable reserves make coverage unavailable while complete delta and recommendations remain usable. Unused limits do not carry over.
- **Rationale**: Keeps the human in control and makes the arithmetic observable.
- **Consequences**: Suggested amounts are displayed only. Incomplete allocations remain drafts and disable final recommendations. Coverage inputs stay independent so one unavailable input does not erase unrelated valid results.
- **Affected specs**: `budget-summary` (`add-budget-summary`), `planning` (`add-planning`), `dashboard` (`add-dashboard`)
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
- **Choice**: Automatic month closure and recalculation never mutate Statement rows or account observations. Intentional add, edit, delete, duplicate, date-move, import, and undo actions warn before a write affecting a closed month; date moves check both source and destination months, a batch uses one confirmation naming all affected closed months, cancel changes nothing, and confirm applies only requested changes, recalculates affected reports, and preserves account observations and copied plans. Overrun warnings appear only on Home and never block real expenses. There are no recurring entries or automated drafts, and unused limits never roll into another month.
- **Rationale**: Keeps records accurate and flexible while preserving plan history and separating closure side effects from deliberate corrections.
- **Consequences**: Correcting January refreshes January totals while February's copied plan remains independent. Closed-month edits require acknowledgment; closure itself creates no transactions and never alters rows or observations.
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

## DEC-013 — Pending conversions and aggregate rounding use shared consumer contracts

- **Status**: Accepted as specification direction; arithmetic default adopts engineering default `currency-policy-v1` (DEC-012), while Q01–Q03 and Q10 remain owner decisions
- **Origin**: Phase 3 review corrections R3–R4 and Phase 4 documentation (not a new owner decision); extended by Phase 4 review R3 coverage ownership and dependency rules
- **Context**: Missing currency rates and rounded row displays can otherwise create spendable surplus that does not exist or consumer totals differing by one minor unit. Budget Summary and Dashboard could also duplicate coverage calculations or let unrelated pending inputs erase valid results.
- **Choice**: Invalid supplied rate input is rejected before save; a valid saved entry without a usable rate stays visibly pending/incomplete, excluded from complete totals, and never produces final surplus, top-up recommendations, or a definitive overrun. Resolving it with an explicit valid rate updates stored conversion facts once and refreshes Statement, Planning, Budget Summary, and Dashboard once without duplicate rows or account mutations. Aggregates compute from exact unrounded facts and round once at the final target boundary; consumers agree and visibly explain any one-minor-unit difference from displayed row sums. Positive share allocation floors to minor units and assigns leftover units by largest fractional remainder with stable account-ID tie-breaking. Budget Summary owns coverage calculations and Dashboard consumes them. Coverage completeness depends only on reserve and expense inputs: pending income does not invalidate complete coverage, pending selected-month expenses invalidate only primary (known reserves remain visible), pending historical-window expenses invalidate only secondary, and unavailable reserves leave complete actual delta and eligible recommendations usable.
- **Rationale**: Keeps incomplete data from masquerading as money and gives all consumers one deterministic, auditable arithmetic contract with a single coverage owner.
- **Consequences**: Missing reserve capital affects coverage independently of complete income and expenses. Missing expense history differs from confirmed zero expenses. All related scenarios remain planned until implementation tests exist.
- **Affected specs**: `currencies` (`add-currencies`), `statement` (`add-statement`), `planning` (`add-planning`), `budget-summary` (`add-budget-summary`), `dashboard` (`add-dashboard`), `accounts`, and `holdings`
- **Related scenarios**: A05, A10, A11, A12; pending-conversion, pending-income, pending-history, and aggregate-rounding scenarios
- **Supersession**: None

## DEC-014 — Historical coverage anchor uses the selected period

- **Status**: Accepted for M1 specification and planning (not implemented)
- **Origin**: Owner acceptance of the R4 selected-period interpretation for Q03 recorded in the Phase 5 handoff; originally drafted as an engineering default in `add-budget-summary` design/spec
- **Context**: "Last three closed months" was ambiguous when the user views an older closed month or an open selected month; anchoring on the current wall-clock month could let later periods change an earlier period's coverage.
- **Choice**: End the three-month historical window at the selected month when it is closed; otherwise use the most recent closed month preceding the selected month. Preserve incomplete-history, untracked-month, zero-denominator, and pending-historical-expense behavior.
- **Rationale**: Makes historical coverage stable for the viewed period, consistent with the displayed selected month, and reconciled with Q03.
- **Consequences**: After April closes, viewing closed March uses January–March regardless of April expenses; an open April uses January–March. A later period does not silently move an earlier closed-month window.
- **Affected specs**: `budget-summary` (`add-budget-summary`), with consumption by `dashboard` (`add-dashboard`)
- **Requirement/scenario mapping**: `Three-closed-month secondary coverage and history limits` — "A10 secondary coverage uses three closed months", "Open selected month anchors historical average to preceding closed month", "Pending historical expense makes only secondary coverage incomplete".
- **Planned verification**: Planned `budget-summary` and `dashboard` boundary tests for closed selected month, open selected month, year boundary, incomplete history, and pending historical expense; not created or executed.
- **Related scenarios**: A10, pending historical-window expense, open selected month anchor
- **Supersession**: None

## DEC-015 — R5.1 shell, responsive layout, five themes, and accessible controls

- **Status**: Accepted for M1 specification and planning (not implemented)
- **Origin**: Phase 5 R5.1 owner review reference reconciling Q15 and Q16; detailed sidebar sizes, breakpoints, palette mechanics, and accessibility defaults are engineering specifications recorded in `personalization` and `design-system.md`, not separate Q decisions
- **Context**: The prototype shell needed one stable information architecture, a complete visual system, and minimum-window rules without importing prototype code or assets.
- **Choice**: Keep six fixed destinations (Home, Statement, Accounts, Planning, AI Chat, Settings). Collapse the left navigation between expanded (~224px) and compact (~74px) states; use one theme-aware fill for the Pocket mark. Put display-currency and theme controls in the header and no global add action. AI Chat replaces section navigation with profile-scoped conversations and Back; Back restores the prior navigation state. Support the `720×480` application minimum with bounded internal scrolling and no page-wide horizontal overflow. Ship Light, Dark, Y2K, Premium, and Cosmos together. Light and Dark default accents are `#007676` and `#55DAD0`; custom accents apply only to Light/Dark while Y2K/Premium/Cosmos keep independent palettes. The header theme toggle moves Light↔Dark, Y2K→Dark, and Premium/Cosmos→Light. Specialty themes use local CSS/tokens only (Windows 95-style bevels, restrained dark/gold/serif ornament, true `#000000` sparse-star space), with visible focus, accessible names, non-color cues, and reduced-motion support.
- **Rationale**: Keeps navigation predictable while allowing distinct themes and small-window use without page-wide overflow or inaccessible controls.
- **Consequences**: Theme, accent, locale, and sidebar state are per-profile preferences; visual changes never alter financial data. The approved token tables think in semantic tokens and document measured contrast; implementation must still verify actual foreground/background pairings. The owner authorized importing the approved Pocket SVG as the local B0 favicon on 2026-12-26 (`public/CheapApp-Pocket.svg`); future in-app rendering uses that local asset with one theme-aware fill, and no prototype code or other assets are imported.
- **Affected specs**: `personalization` (`add-personalization`), `dashboard` (`add-dashboard`), `support` (`add-support`), `design-system.md`, `architecture.md`
- **Requirement/scenario mapping**: `personalization`: `Fixed six-destination shell and collapsible navigation` — "Fixed destinations and collapsed navigation", "AI Chat replaces navigation and Back restores it", "Header controls exclude a global add action"; `Responsive desktop layout and overflow handling` — "Minimum window remains operable without page-wide overflow", "Long values remain readable in bounded regions", "Focus survives a breakpoint change"; `Complete five-theme set and theme previews` — "All five themes ship and preview together", "Specialty theme directions use their required visual cues"; `Standard palettes, custom accents, and reset` — "New standard theme starts with its approved accent", "Custom HEX derives shades and rejects invalid input", "Reset and specialty themes keep independent palettes"; `Header theme toggle behavior` — "Header toggle switches standard and specialty themes", "Toggling themes preserves the custom standard accent"; `Compact Settings information architecture` — "All Settings groups are reachable"; `Accessible focus, controls, and motion` — "A22 five-theme keyboard navigation keeps content readable", "Icon-only controls expose accessible names", "Reduced motion removes nonessential decorative motion".
- **Planned verification**: Future unit/component tests for six-destination and Back behavior, compact/expanded navigation, `720×480` and breakpoint focus retention, theme preview/toggle/custom-accent reset, settings label activation, keyboard navigation, and reduced motion; design-document contrast calculations are recorded, but implementation/pixel and actual control tests are not created or executed.
- **Related scenarios**: A22
- **Supersession**: Refines DEC-008 without changing its owner-decided fixed-layout and five-theme release requirement.

## DEC-016 — Statement suggestions are immediate, bounded, keyboard-explicit, and local

- **Status**: Accepted for M1 specification and planning (not implemented)
- **Origin**: Phase 5 R5.1 owner review reference and statement mockup review; engineering clarification in `add-statement` design/spec, extending Q04/Q05/Q09 without creating recurring entries or fixed category caps
- **Context**: Dense keyboard entry needs type choice and category/comment suggestions that do not auto-fill other fields, widen the grid, leak profile data, or imply network services.
- **Choice**: On a blank row, focusing the type cell immediately offers Income and Expense. Category, subcategory, and comment matches start only at two trimmed characters, respect composition and case, deduplicate, stay visibly bounded, honor selected type/parent, and hide at one character, Escape, or blur. Tab accepts only a visibly highlighted suggestion and advances without filling any other cell. Large category trees have no fixed category-count limit or page-wide widening; archived items do not appear as new suggestions. Comment suggestions come only from saved active-profile comments, exclude unsaved drafts and the current row's own comment, deduplicate to a safe display value, remain local, and send no request.
- **Rationale**: Preserves fast grid entry while preventing accidental completion, hidden rewrites, and cross-profile or network leakage.
- **Consequences**: Blank cells and partial drafts never enter committed totals. Suggestions and comment-history state are transient and clear on logout, profile switch, or close.
- **Affected specs**: `statement` (`add-statement`), with transient-overlay cleanup in `personalization` (`add-personalization`)
- **Requirement/scenario mapping**: `statement`: `Immediate type choice and two-character matches` — "Immediate type choices appear on blank type focus", "One and two character transitions show and hide suggestions", "Tab completion accepts only the highlighted suggestion", "Large category sets remain bounded", "Localized matching respects composition and case"; `Profile-scoped safe comment history` — "Comment history excludes drafts, current row, and other profiles", "Comment history stays deduplicated and local"; `Dependent category suggestions and archived history` — "Suggestions follow selected type and parent".
- **Planned verification**: Future component/persistence tests for immediate type choices, one/two-character visibility, composition/case, bounded large trees, highlighted-only Tab completion, draft/current-row/profile exclusions, no network request, and cleanup after profile change; not created or executed.
- **Related scenarios**: A01, A04, A14
- **Supersession**: None

## DEC-017 — Planning uses one-scroll tables, four drillable pies, explicit parent targets, and an adjacent support slot

- **Status**: Accepted for M1 specification and planning (not implemented)
- **Origin**: Phase 5 R5.1 owner review reference; engineering presentation and allocation-layout specification in `add-planning` design/spec, consistent with Q01/Q10/DEC-014 and Q19/DEC-010
- **Context**: Planning needed a compact but complete R5.1 screen that compares plans and actuals without double counting, fabricated chart slices, or displacing allocation controls when support appears.
- **Choice**: Planning is one vertically scrollable destination with separate income and expense tables, expandable subcategories, unobtrusive inputs, and totals below; omit a separate plan-minus-actual column and reveal differences on hover/focus. Render four independent plan/actual by income/expense pies that drill into subcategories and return with Back; do not fabricate slices for empty, one-category, unmatched, or zero data. A parent target defaults to Auto (sum of present child targets; missing child targets are not zero); an explicit parent target overrides only that parent and persists through child edits and copies until Auto is restored. Keep missing targets, intentional zero, incomplete actuals, and archived labels distinct. Place the allocation editor in a half-width lower panel with an adjacent optional Support slot; group each percentage input with its recommended amount and wrap long localized account labels without overlap or page overflow. Ineligible/hidden support leaves no placeholder.
- **Rationale**: Keeps table, chart, and allocation data honest and usable in a single bounded scroll region while preserving parent/child arithmetic and keyboard/drill interactions.
- **Consequences**: Planning remains the owner of plan/actual comparisons and overrun derivation; support content never changes planning values. Actual pending conversions exclude final delta and definitive overruns; Home alone shows overrun alert banners.
- **Affected specs**: `planning` (`add-planning`), `support` (`add-support`), `dashboard` (`add-dashboard`), `budget-summary` (`add-budget-summary`)
- **Requirement/scenario mapping**: `Parent target auto-follow and explicit override` — "Auto parent follows child sums while children change", "Explicit parent override persists until Auto is restored"; `Missing versus intentional zero and over-allocation callout` — "Missing limit differs from intentional zero", "Child over-allocation is called out while editing"; `Single-scroll tables and four drillable pies` — "Tables omit a difference column and reveal it on hover or focus", "Four category pies drill independently and return with Back", "Empty, one-category, unmatched, and zero charts stay honest"; `Allocation editor layout and adjacent support slot` — "Percentage and amount grouping with long labels", "Support banner coexists without displacing planning values"; `Pending conversions and aggregate rounding agreement` — "Pending conversion keeps plan actual incomplete", "Aggregate planning values explain one-kopeck row difference"; `Overrun alerts belong only on Home and never block expenses` — "A08 overrun warning appears only on Home and expense remains valid", "Pending actuals prevent a definitive overrun claim".
- **Planned verification**: Future planning component/calculation tests for parent Auto/override and copy persistence, four independent pies and Back focus, empty/zero charts, pending conversions, one-scroll bounded layout, long label wrapping, and support-slot coexistence; not created or executed.
- **Related scenarios**: A07, A08, A09, A10, A19
- **Supersession**: Refines DEC-009's planning presentation without changing closure or warning decisions.

## DEC-018 — Equity maps use verified nine-family classification, local position values, and independent weighting

- **Status**: Accepted for M1 specification and planning (not implemented)
- **Origin**: Phase 5 R5.1 owner review reference; provider classification/weighting boundaries in `add-market-data`, `add-holdings`, and `add-dashboard` specs, consistent with DEC-010, DEC-013, OQ-010, OQ-011, and Q18
- **Context**: Home needs honest equity sector maps and top-four tiles without inventing classifications, treating index membership as exchange coverage, sending holdings to providers, or turning missing weights into zero.
- **Choice**: Market Data classifies eligible equities into exactly nine verified sector families (financials; oil and gas; IT and telecom; metals and mining; electric utilities; consumer; chemicals and petrochemicals; real estate and construction; transport) or Other when unmapped/unverified. Classification uses verified provider data and a versioned mapping; index membership is not coverage. Market Data supplies verified return, turnover, provenance, period, and freshness inputs; Holdings locally aggregates the active profile's complete per-equity position values by instrument and valuation date and never transmits quantities. Home shows at most the four highest-weight eligible equities globally using either turnover or position-value weighting selected independently of map visibility toggles, with no sector labels or one-per-sector quota; an entry missing a required weight is excluded rather than zero. The expanded all-sector map groups by the same families plus Other, supports all-sector and individual-sector filters with return, source, timestamp, period, empty, and stale states, and excludes unverified token identities/networks and unsupported bond valuations from priced tiles.
- **Rationale**: Produces stable, auditable maps where rankings and sector labels can be traced to verified inputs and never fabricate market participation.
- **Consequences**: Dashboard consumes inputs and performs no provider calls or formula recalculation. Heatmap visibility and weighting are per-profile settings. Missing/partial/stale market data leaves personal data usable and never fills synthetic prices. Provider legal terms and crypto/bond roster questions remain open before live integration.
- **Affected specs**: `market-data` (`add-market-data`), `holdings` (`add-holdings`), `dashboard` (`add-dashboard`), `personalization` (`add-personalization`), `security.md`, `architecture.md`
- **Requirement/scenario mapping**: `market-data`: `Verified equity sector families and classification` — "Verified classification records source and mapping version", "Unmapped equity becomes Other and index coverage is not assumed"; `Equity turnover and weighting eligibility inputs` — "Missing turnover is unavailable rather than zero"; `holdings`: `Equity position-value weighting input` — "Eligible holdings aggregate locally by equity instrument", "Incomplete equity position is not a zero weight"; `dashboard`: `Top-four equity map and selected weighting` — "Multiple top-four equities can share one industry", "Changed weighting re-ranks eligible equities", "Missing weight excludes an entry rather than becoming zero"; `Expanded sector map and filtering` — "Expanded map shows sector families and unmapped Other", "Individual sector filter preserves provenance and empty or stale states"; `Unverified instruments and unsupported valuations are not priced` — "Unverified token or unsupported bond is excluded from priced tiles"; `Separate market section with complete provenance` — "Equity and crypto maps toggle independently".
- **Planned verification**: Future domain/component tests for nine-family/Other classification and mapping version, index-membership non-assumption, local aggregation and incomplete-position exclusion, top-four ranking and missing-weight exclusion for both weightings, independent map toggles and sector filters, stale/empty states, and provider privacy/no-holdings transmission; not created or executed.
- **Related scenarios**: A18, A21
- **Supersession**: Refines DEC-010's optional market/holdings direction without changing its owner decisions.

## DEC-019 — Home composes a local Share preview/PNG beside optional Support

- **Status**: Accepted for M1 specification and planning (not implemented)
- **Origin**: Phase 5 R5.1 owner review reference; detailed Home/Share layout and local PNG boundaries in `add-dashboard` and `add-data-exchange` specs, consistent with Q14 and Q15
- **Context**: Share must remain visible even when support is hidden, match the preview exactly, and avoid screenshots, uploads, hidden metadata, or financial leakage; the Home composition also needs a stable personal-to-market order.
- **Choice**: Keep Home fixed with personal summary first, market section next, and a bottom support/share row; attention cards scroll horizontally. Place one quiet square Share control beside optional Support whose width and height equal the rendered Support banner height; the entire square is the sole Share action. When Support is hidden/ineligible, leave no placeholder and keep Share operable; use 136px as the proposed responsive default for the standalone Share square from the R5.1 reference, not a fixed policy. Share opens a local preview with user-chosen period and independent income, expenses, closing balance, capital change, actual delta, and optional cumulative-delta chart options sourced from owning capabilities; unavailable data is omitted/labeled a gap, never zero, and preview state is session-scoped and clears on logout/profile switch. Export is disabled when no selected content exists. Data Exchange encodes PNG locally from the same allowlisted preview snapshot; it must not screenshot the desktop, auto-post/upload, or include hidden text, identifiers, private paths, AI context, raw transactions, or metadata beyond safe image basics. Export requires a local destination, warns about derived/disclosable content, supports cancel/overwrite confirmation, and reports failures without altering financial data.
- **Rationale**: Gives users a controlled derived image with exact preview parity and no hidden channel for financial data or support placement.
- **Consequences**: When Support is shown, Share geometry depends on Support's rendered height, not a fixed square size; when Support is hidden, the 136px standalone default is proposed and may adapt to layout rather than being fixed policy. Support content never carries financial data. PNG output is derived plaintext disclosure, while XLSX remains a separate human-readable export contract.
- **Affected specs**: `dashboard` (`add-dashboard`), `data-exchange` (`add-data-exchange`), `support` (`add-support`), `design-system.md`, `security.md`
- **Requirement/scenario mapping**: `dashboard`: `Home share square and support coexistence` — "Share square matches different support banner heights", "Support hidden leaves Home sharing available", "Share square exposes one accessible action"; `Local share preview options and owner data` — "Share preview reflects selected-period owner values with labels", "Unavailable conversion or observation is a labeled gap", "Long amounts and negative values remain readable", "Cumulative delta chart is optional and respects gaps"; `Share preview parity, export gating, and session cleanup` — "No selected content disables export", "Preview clears on logout or profile switch", "Preview and encoded export share one allowlisted snapshot"; `data-exchange`: `Local PNG share-statistics encoding` — "Share PNG matches the approved preview", "PNG omits private metadata and raw records", "Missing conversion or gap is not zero in a share image"; `Local export save outcomes` — "Cancel leaves no export and no data change", "Overwrite confirmation and write failure are explicit", "Share export remains unavailable without selected content".
- **Planned verification**: Future component/domain/export tests for banner-height geometry across themes/locales, hidden-support layout, keyboard Share activation, preview owner/gap values and session clearing, preview/PNG parity, metadata/raw-record exclusion, export gating, and destination/cancel/overwrite/failure behavior; not created or executed.
- **Related scenarios**: A08, A20, A21
- **Supersession**: Refines DEC-010's export/support boundaries and adds the R5.1 Home share composition.

## DEC-020 — AI Chat uses bounded switches, static localized opening copy, and confirmed owner-capability writes

- **Status**: Accepted for M1 specification and planning (not implemented)
- **Origin**: Phase 5 R5.1 owner review reference; engineering AI shell, permission, disclosure, and session boundaries in `add-ai-assistant` design/spec, consistent with Q17/Q18 and extending the ten-switch permission model
- **Context**: AI can help only if users can see and control data disclosure, entry remains usable without a model, conversations do not leak across profiles, and proposed changes cannot bypass normal validation.
- **Choice**: AI is optional in M1 with a local endpoint or optional external provider using the user's own key; no bundled/shared key or mandatory account, and an unconfigured assistant stays local with no network request. AI Chat replaces section navigation with profile-scoped conversations, New chat, active conversation title in the header, and Back restoring section navigation. A new chat shows a brief neutral localized greeting plus a finance-specific input hint drawn independently from semantic localized pools with no personal data; copy remains stable on redraw, with no suggestion-button clutter or typed-data-dependent greeting. Expose granular permissions for all ten R5.1 switches plus categories, individual transactions, birth date, and calculated values, defaulting off/minimal; application code enforces permissions before assembling context, history, tools, summaries, or derived values, prompts cannot enforce access, and an outbound preview shows destination and fields. AI may request current quotes/market metrics only through bounded tools using approved Market Data policy/public identifiers; arbitrary network/shell/file access is forbidden. AI may analyze and prepare changes, but writes require an exact before/after preview and explicit confirmation, then revalidate permissions/data version/session/business rules and apply once through the owning capability. Treat model/tool/imported text as untrusted/inert. Keep credentials separate and masked, absent from prompts/logs/exports/share images; switching providers must not reveal prior keys. Conversations, permissions, connection settings, and proposals are profile-session scoped; logout/switch/close cancels/isolates in-flight work and rejects late responses. Retention and credential-storage design remain review items before live integration.
- **Rationale**: Keeps the human in control, makes disclosure visible before sending, and prevents AI from becoming a second write or network path.
- **Consequences**: AI cannot silently mutate financial records, access denied data, or claim responses when offline/disconnected. No live provider calls or AI integration code exist at B0.
- **Affected specs**: `ai-assistant` (`add-ai-assistant`), `market-data` (`add-market-data`), `personalization` (`add-personalization`), `profiles` (`add-profiles`), `security.md`, `architecture.md`
- **Requirement/scenario mapping**: `ai-assistant`: `Optional M1 assistant and provider setup` — "Local and user-key external providers can be configured", "Unconfigured assistant leaves messages local"; `Granular data permissions enforced before context assembly` — "A17 denied comments are absent and rejected edit mutates nothing", "Permissions default to minimal disclosure", "Permission change applies before the next request"; `Minimum disclosure, exclusions, and outbound preview` — "Outbound preview shows destination and fields", "Secrets and unrelated fields never enter AI context"; `AI Chat shell, conversations, and static opening copy` — "Conversation sidebar, New chat, and Back operate by keyboard", "Greeting and hint vary independently with controlled randomness", "Opening copy keeps localized pools and no personal data"; `Bounded tools and market requests` — "Market tool uses only reviewed public inputs", "Unapproved tool or permission is blocked"; `Proposal preview and explicit confirmation` — "Exact preview is required before an AI-proposed edit", "Stale or cross-profile proposal is rejected", "Confirmed proposal revalidates and applies once"; `Untrusted model and imported content` — "Prompt injection cannot widen permissions", "Malicious output is inert and not executed"; `Credential handling and provider boundaries` — "Key is absent from prompts, logs, exports, and share images", "Provider change does not leak the prior key"; `Profile isolation and conversation lifecycle` — "A18 profile switch isolates in-flight AI work", "Late AI response cannot mutate the new session", "Reopening does not replay a queued proposal"; `Connectivity and failure honesty` — "Failed or timed-out request is reported honestly", "Cancelled send produces no request or mutation".
- **Planned verification**: Future domain/component/IPC tests for setup gating, all permission switches/defaults, pre-context enforcement and outbound preview, static localized greeting/hint pools, bounded market tool and blocked tools, proposal exact-preview/revalidation/single apply, prompt-injection/resource boundaries, credential exclusion/provider switching, and profile lifecycle cleanup; not created or executed.
- **Related scenarios**: A17, A18, A21
- **Supersession**: Refines DEC-010 and the AI portion of DEC-008's shell without changing Q17/Q18.

## DEC-021 — Support placements stay voluntary, placement-gated, local-rendered, and destination-reviewed

- **Status**: Accepted for M1 specification and planning (not implemented)
- **Origin**: Phase 5 R5.1 owner review reference; detailed eligibility, layout, service selection, preferences, privacy, and theme integration in `add-support` design/spec, consistent with Q19 and resolving how OQ-015 is handled without inventing a URL
- **Context**: Voluntary support must not gate features, send data, auto-prompt, break planning/Home composition, or imply payment URLs that the owner has not approved.
- **Choice**: Support is optional and disable-able in M1 without feature gates. Home may render a non-blocking themed support region with service actions arranged horizontally. Dashboard owns the adjacent square Share control and its geometry/height relationship; Support owns banner content and rendered height. Planning shows a support placement only when the selected month's complete actual delta is positive and strictly greater than the immediately previous calendar month's complete actual delta, the comparison is complete, and support reminders are enabled; otherwise no Planning placement appears and no comparison data is fabricated. When eligible, the Planning support region sits in the adjacent lower panel without replacing totals/tables/charts: heart glyph and heading left, service actions stacked vertically right, with long localized text wrapping and no page-wide overflow. Boosty, DonationAlerts, and Ko-fi can be shown/hidden independently of whether a reviewed recipient URL is configured; never invent/guess/derive a URL, and an unconfigured service has no active link. A configured link opens only on explicit user activation to a plain reviewed external URL with no financial/profile identifiers or state added; Support performs no provider request on render, no payment processing/contribution recording/callbacks, and no usage event. Settings disables reminders only through a user-initiated simple confirmation; cancel changes nothing, confirm persists the profile preference and immediately removes all placements; re-enabling has no modal/unsolicited prompt. Preferences are profile-isolated.
- **Rationale**: Preserves support as a truthful voluntary choice and keeps it separate from financial computation, sharing, and reminders.
- **Consequences**: Support can be selected but unavailable until a reviewed URL exists. Theme/locale copy must wrap and remain keyboard/screen-reader operable. Support lifecycle state clears on profile change.
- **Affected specs**: `support` (`add-support`), `dashboard` (`add-dashboard`), `planning` (`add-planning`), `personalization` (`add-personalization`), `security.md`
- **Requirement/scenario mapping**: `support`: `Optional voluntary support without feature gates` — "Every core feature works without support"; `Home support placement and share coexistence` — "Home support actions remain horizontal", "Hiding support leaves no support placeholder"; `Planning support eligibility and useful fallback` — "A19 eligible Planning banner disappears after disabling reminders", "Equal, negative, or missing previous delta suppresses support", "Disabled reminders suppress the Planning placement"; `Planning support layout within the page` — "Planning banner keeps heading and services in separate columns", "Long localized heading wraps within the banner"; `Service selection and unresolved destinations` — "Unconfigured service has no invented link", "Configured service opens externally only on activation", "Service visibility is independent from destination availability"; `User-initiated reminder preference and confirmation` — "Cancelling disable confirmation keeps reminders", "Reminder preference is isolated per profile"; `Support accessibility and theme integration` — "Support actions are keyboard and screen-reader operable", "Support copy localizes and themes without remote assets"; `Support privacy and no automatic external transmission` — "Rendering support makes no provider request", "External support activation carries no financial state".
- **Planned verification**: Future domain/component tests for support-free feature operation, Home horizontal actions, Planning eligibility boundaries (positive/increasing/complete/enabled vs equal/negative/missing/pending/disabled), allocation-panel coexistence and long localized wrap, independent service visibility/URL activation, disable confirmation/cancel/profile isolation, keyboard/theme behavior, and render/activation network privacy; not created or executed.
- **Related scenarios**: A19
- **Supersession**: Refines DEC-010's support boundary and relates to DEC-019's Share square geometry.

## DEC-022 — Launch localization is RU/EN per profile with synchronized, transient-safe preferences

- **Status**: Accepted for M1 specification and planning (not implemented)
- **Origin**: Phase 5 R5.1 owner review reference resolving OQ-003 as Russian and English at launch; engineering semantic-identifier, fallback, preference-sync, and cleanup rules in `add-personalization` design/spec, using Q15/Q16
- **Context**: The owner selected RU/EN launch support, and R5.1 screens share header/Settings state while profile switches and async results could leak preferences, overlays, or data.
- **Choice**: Ship Russian and English UI from launch. Store the active locale per profile and identify authored strings by semantic IDs rather than English text. Locale changes immediately update navigation, labels, dialogs, errors, keyboard hints, dates, numbers, currency display, and plural forms without rewriting user-authored names/comments/categories or financial facts. Missing translations use safe semantic fallback labels or fallback strings, never expose raw keys/private data, and keep controls operable. Header and Settings share the active profile's display-currency, theme, accent, locale, and other preference state; changes update both views immediately, are profile-isolated, and display-currency changes are reversible without rewriting base currency/native values/facts. Store theme, custom accents, locale, sidebar state, map visibility, and weighting per profile. On logout, profile switch, or close, clear transient previews, suggestion/comment-history overlays, and in-flight preference updates; reject late responses so the destination profile retains only its own preferences and financial data. Keep English as the repository/authoring language even though UI localization ships.
- **Rationale**: Provides the owner-selected bilingual launch experience and consistent per-profile preferences without corrupting user data or leaking transient state across sessions.
- **Consequences**: Semantic string catalogs and plural/date/number formatting are required before UI implementation. Missing translation tests are required. OQ-003 is resolved; other product questions remain separate.
- **Affected specs**: `personalization` (`add-personalization`), `profiles` (`add-profiles`), plus preference-consuming screens in `statement`, `planning`, `dashboard`, `ai-assistant`, `support`, and `settings`
- **Requirement/scenario mapping**: `personalization`: `Launch localization, formatting, and fallback` — "Russian or English is available from first launch", "Locale change updates formatting without rewriting user data", "Missing translation falls back without breaking the interface"; `Synchronized header and Settings controls` — "Header and Settings display currency stay synchronized", "Settings theme and locale update only the active profile"; `Compact Settings information architecture` — "All Settings groups are reachable", "Associated label operates its switch exactly once"; `Profile-isolated visual state and transient cleanup` — "Profile switch isolates theme, locale, accent, and sidebar state", "Late preference update is rejected after session change", "Logout clears transient visual overlays".
- **Planned verification**: Future localization and preference tests for RU/EN first-launch rendering, semantic catalog coverage/plural/date/number formatting, locale switch preserving user content, missing-key fallback, header/Settings sync and reversible display currency, per-profile persistence, label toggle activation once, and cleanup/rejection after logout/switch/close; not created or executed.
- **Related scenarios**: A12, A18, A22
- **Supersession**: Resolves OQ-003 and refines DEC-008's per-profile theme/preferences direction.

## DEC-023 — Owner-approved password, calendar, statement, and user-filesystem policies

- **Status**: Accepted for M1 implementation and reconciliation (password/KDF code remains unimplemented)
- **Origin**: Owner decisions recorded in the 2026-12-26 M1a.1 assignment; resolves OQ-004 and the password-policy portion of OQ-005 while leaving KDF calibration open
- **Context**: Implementation needs one explicit policy for passwords, time zones, statement columns, and user resources instead of conflicting early options.
- **Choice**: Passwords use 12–128 characters, no mandatory composition classes, a strength indicator, and an offline common-password blocklist; Argon2id calibration remains pending. Calendar policy uses the current OS time zone automatically, UTC technical timestamps, preserved `YYYY-MM-DD` financial dates, local month boundaries, and rollback detection preventing accidental reopening of closed months or duplicate backups. Statement shows six visible columns—Type, Date, Category, Subcategory, Amount, Comment—with currency selection inside Amount and optional account in row details. User data lives under `%APPDATA%/CheapApp/` on Windows or `$XDG_DATA_HOME/CheapApp/` with `~/.local/share/CheapApp/` fallback, containing `profiles/`, `locales/`, `themes/`, `backups/`, and `config.json`; user themes/locales are declarative JSON with inheritance, semantic keys, auto discovery plus manual reload, preservation of custom files, safe failure for invalid resources, no JavaScript/arbitrary CSS/remote executable assets, profile-scoped active selections, external portable profile paths, and no financial/secret data in global config. A graphical theme editor and `community/` implementation remain outside MVP.
- **Rationale**: One deterministic policy removes ambiguity before implementation and aligns security, calendar correctness, and filesystem safety.
- **Consequences**: All consumers must use the shared calendar/money/path primitives; no profile time zone is persisted; invalid resources cannot crash the app; KDF parameter selection still requires calibration evidence.
- **Affected specs**: `profiles`, `profile-storage`, `statement`, `planning`, `backups`, `personalization`, `domain-foundation`
- **Related scenarios**: A11, A12, A15, A18, A22; domain-foundation scenarios
- **Supersession**: Resolves OQ-004 and supersedes conflicting early password/composition options.

## DEC-024 — M1a.1 domain foundation is implemented in Rust with tests

- **Status**: Implemented and tested in the working tree (unstaged/untracked; human review pending)
- **Origin**: M1a.1 domain-foundation assignment
- **Context**: Later M1 capabilities need shared exact arithmetic, calendar/time, opaque IDs, and safe user-data paths before feature screens or storage exist.
- **Choice**: Add `domain::{decimal,currency,money,calendar,ids,error}`, `filesystem`, and `platform::time` modules under `src-tauri/src`, exposing them from `lib.rs` without changing Tauri `run()` or the blank frontend. Use fixed-scale 18-digit `i128` decimals, `currency-policy-v1` minor units (JPY 0, others 2), UTC/local offset contracts, canonical UUID v4 typed IDs, and injected path/time adapters. Direct dependencies are `uuid` 1.30.0 (`v4`) and `time` 0.3.55 (`local-offset`), pinned in `Cargo.lock`.
- **Rationale**: Reproducible, testable pure Rust primitives prevent floating-point and timezone drift and keep user-resource handling inside safe boundaries.
- **Consequences**: `cargo test --locked` now runs 39 Rust tests; profile encryption, storage, backups, UI, theme/locale loading, and providers remain unimplemented and all their scenarios remain planned.
- **Affected specs**: `domain-foundation` (`add-domain-foundation`), consumers `currencies`, `profiles`, `profile-storage`, `backups`, `statement`, `personalization`
- **Related scenarios**: All `domain-foundation` spec scenarios
- **Supersession**: Refines DEC-012/DEC-013 arithmetic and DEC-015/DEC-022 personalization foundations.
