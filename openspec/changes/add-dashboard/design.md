# Design: add-dashboard

## Context

Dashboard is the fixed Home surface that composes owner projections into the R5.1 desktop layout. It owns presentation, block order, capital controls, attention-card behavior, market/map presentation, the share square, local share preview, accessibility, and session cleanup, but not financial calculations, provider access, Support content, or PNG encoding. Personal content leads; market content follows; the support/share row sits at the fixed bottom. B0 and the current repository have no Dashboard UI or domain module.

## Goals and Non-Goals

**Goals:**

- Provide a fixed Home with personal-first capital and budget context, compact horizontal attention cards, and Home-only overrun alert banners.
- Consume owner projections for capital observations, income, signed expenses, plan, actual delta, reserve coverage, completeness, pending states, and rounding.
- Present equity and crypto maps with verified provenance, top-four global equities, expanded sector filtering, independent visibility, and selected weighting.
- Define the equal-height share square beside Support, the local share preview, export parity boundary, and session cleanup.
- Keep personal totals usable offline and provide keyboard, screen-reader, non-color, zoom, and reduced-motion behavior across themes.

**Non-Goals:**

- No independent valuation, conversion, allocation, coverage, delta, sector-classification, or weighting calculations.
- No provider requests, cache writes, credential handling, or provider access expansion.
- No Support eligibility, banner content, destination URLs, payment flow, or subscription behavior.
- No PNG renderer/encoder or save dialog implementation; Data Exchange owns those from the Dashboard snapshot.
- No uploads, auto-posting, desktop screenshots, hidden metadata, public links, or fabricated market values.

## Decisions

- **Fixed composition (Q15, R5.1)**: Home order is personal capital and current-month summary, actionable attention cards, separate market section, then the support/share row. The order is stable across profiles, themes, and provider availability. The support/share row remains at the bottom when support is hidden, reflowing around the still-available share square without moving personal or market blocks. Theme tokens belong to Personalization.
- **Capital controls and plot**: Capital history uses Accounts daily account observations for the selected week, month, or year period. The user changes the period from the period label; this never changes the separate current monthly budget. The capital line plot uses a precise compact point tooltip with date and value, no left numeric axis, and no vertical hover bands. Keyboard and screen-reader users receive equivalent point values through an accessible text or table alternative. Dashboard consumes the series and period results from Accounts rather than deriving observations.
- **Personal summary**: Home shows total capital, period change, current-month status, and owner completeness labels. The personal financial row shows actual income and signed red expenses together with plan, actual delta, and reserve coverage; it never renders a Home budget progress bar. Plan targets and actuals keep missing-versus-zero distinctions from Planning, and income/expense/delta values remain incomplete when an owner marks them incomplete.
- **Completeness and pending conversion (R3)**: Accounts owns capital completeness and Budget Summary owns coverage and coverage completeness. Dashboard displays those results without recomputing coverage or inferring it from unrelated flags. With 120,000 RUB selected reserves and 50,000 RUB complete expenses, pending income alone leaves primary coverage at 2.4 months while actual delta is incomplete; pending selected-month expenses keep reserves visible while making primary coverage incomplete; pending historical expenses make only secondary coverage incomplete; missing reserves make coverage unavailable while complete actual delta and recommendations stay usable. Known partial income or expense is never presented as final surplus or an allocation basis. Resolving a pending row with a valid rate refreshes Home once with no account change.
- **Rounding (R4)**: Home consumes owner aggregates computed once from exact facts and never sums displayed rounded rows. RUB 200 income plus two USD 1 expenses at RUB 90.125 per USD shows displayed rows of RUB 90.13 while Home shows combined expense RUB 180.25 and distributable surplus RUB 19.75, agreeing with Statement, Planning, and Budget Summary and explaining the one-kopeck difference.
- **Attention cards**: Owner statuses become compact horizontal cards in one row: observed overrun, projected risk, pending conversions, missing or stale capital/reserves, and stale or offline feeds. The row scrolls by touchpad, touch, arrow controls, and keyboard without page-wide overflow; movement controls are hidden when unnecessary, disabled at edges, and do not steal focus at boundaries. Cards show the affected area/period, keep values visible, navigate to matching data, and never auto-fix or mutate records. Observed overspend and forecast risk have distinct labels and are not merged. R5.1's 85% near-limit example and projection heuristic are reviewable engineering defaults, not universal rules; forecast logic must not hard-code category names or mechanically forecast one-off rent. Planning owns status derivation; Dashboard renders the cards.
- **Overrun alerts (A08)**: Only Home presents overrun alert banners, sourced from complete Planning status. Planning may show subtle inline expense warning or over-limit colors, income above-plan success, and neutral accent with non-color cues; those inline colors are not alert banners. Overrun does not block entry/save, reassign plan targets, or move money. Pending actuals never produce a definitive overrun.
- **Market section**: Home shows Bank of Russia key rate, USD and other relevant currencies, precious metals, IMOEX, and separate equity and crypto map blocks from Market Data. Each metric carries value, units, period/effective time, source, retrieval time, provider delay, and freshness status. Equity and crypto map visibility is independently toggleable per profile; the crypto map retains its existing weighted-tile behavior and unverified token exclusions.
- **Equity map composition**: Market Data supplies verified identity, sector family, return, turnover, provenance, period, and freshness. Holdings supplies local per-equity position values. Dashboard selects the active weighting, ranks eligible entries using those owner-supplied values, and renders at most the four highest-weight equities globally, or fewer when fewer are complete. The compact equity map has no sector labels and no one-per-sector quota, so several top entries may share a sector family. Missing required weights exclude an entry rather than become zero. Ranking and tile sizing are presentation operations over owner inputs, not new financial formulas.
- **Equity sector families and expanded view**: Market Data owns the nine-family taxonomy (financials; oil and gas; IT and telecom; metals and mining; electric utilities; consumer; chemicals and petrochemicals; real estate and construction; transport) plus Other for unmapped instruments, using verified provider data and versioned mappings. Dashboard groups the expanded all-sector view by those families, supports all-sector and individual-sector filtering, and displays return, source, timestamp, period, empty, and stale states. Index membership is never treated as exchange-wide coverage. Turnover-versus-position-value weighting and map visibility are independent preferences.
- **Support/share row ownership**: Support supplies the banner content, eligibility, and rendered banner height. Dashboard owns the row composition, the single share square, and all share controls. The square's width and height equal the rendered support banner height; its entire surface is the sole action and there is no nested share icon. When Support is hidden or ineligible, the share square remains available with no empty placeholder and no displacement of unaffected blocks. Height changes from localization, typography, zoom, or wrapping require a one-way remeasure from the row to the square without layout feedback loops. The square has one accessible name and tooltip.
- **Share preview**: Opening the square shows a local preview with a chosen period and independent choices for income, expenses, closing balance, capital change, actual delta, and an optional compact cumulative-delta chart. R5.1's three periods and 1080px square PNG are suggested defaults, not fixed restrictions on the period chooser or renderer. Every value comes from its owner for the selected period: Statement/Currencies for income and expenses, Accounts for closing capital and capital change, Budget Summary for actual delta and its cumulative series. Dashboard labels dates, currency, metric meaning, and gaps; it never infers closing capital from cash flow or substitutes zero for unavailable data. Long digit strings, negative signs, and missing conversions/observations remain readable.
- **Snapshot, export, and privacy boundary**: Dashboard builds a narrow allowlisted snapshot from the visible selected metrics, period, labels, currency, gaps, and optional chart series. Data Exchange renders and locally saves the PNG from that exact snapshot, so preview and export match. Export is disabled when no metric or content is available. Dashboard never renders the encoded file, requests a public link, uploads, auto-posts, or takes a desktop screenshot. The snapshot excludes raw Statement rows, transaction comments, account or profile identifiers, private file paths, encryption details, AI context, and hidden text. The export disclosure warns that the image is unencrypted and derived patterns such as a cumulative curve can reveal cash flow even when numeric totals are hidden.
- **Session cleanup**: Share preview state, selected metrics, chart toggle, and pending snapshot work are bound to the active profile session. Logout, profile switch, or close clears the preview and rejects late owner results. No preview or encoded artifact from the previous profile may appear in the destination profile.
- **Accessibility and sizing**: Charts, maps, attention cards, warnings, and status changes expose keyboard-reachable text/table alternatives and non-color cues. Hover is never the only route to a value, period, source, or freshness. Focus order follows the fixed layout, long localized labels wrap, 720x480 minimum operation remains possible without page-wide overflow, zoom is supported, and reduced motion disables nonessential transitions. All themes follow Personalization tokens and contrast rules.

## Ownership Boundaries

- `dashboard` owns Home composition, capital controls and plot presentation, personal-summary layout, attention cards, the share square, local share preview, share snapshot allowlist, snapshot clearing, and Dashboard accessibility.
- `accounts` owns account observations, capital series/results, period changes, account shares, and capital completeness; `holdings` owns position values and local per-equity position-value inputs.
- `statement`, `currencies`, and `budget-summary` own income/expense rows and aggregates, conversions, pending statuses, actual delta and series, coverage, allocation, and rounding.
- `planning` owns plan comparison, overrun/risk statuses, inline category feedback, and Home overrun status.
- `market-data` owns provider policy, facts, turnover/return eligibility, verified sector families and mapping provenance, freshness, and stale/partial states.
- `support` owns banner eligibility, content, rendered height, reminder preference, and reviewable service destinations; `personalization` owns theming, Settings shell, locale catalogs, and fixed-shell styling.
- `data-exchange` owns PNG rendering/encoding from the approved snapshot, metadata sanitization, local save, cancel/overwrite/failure outcomes, and export disclosure.
- `profiles` and `profile-storage` own session generations, preference/state isolation, cleanup, and encrypted persistence.

## Data Flow

```text
Accounts / Statement / Currencies / Planning / Budget Summary
  -> owner projections: capital series, income, expenses, plan, delta, coverage, completeness
  -> Dashboard personal summary, attention cards, and detail navigation

Market Data + Holdings
  -> verified market facts + classification/turnover + local equity position values
  -> Dashboard top-four map (selected weighting, toggles) and expanded sector map

Support
  -> banner content/eligibility + rendered height
  -> Dashboard support/share row -> one share square of equal height

Share square
  -> local preview (period, metrics, optional cumulative series)
  -> allowlisted Dashboard snapshot
  -> Data Exchange renders/encodes/saves PNG -> same preview/export content
```

Dashboard does not own caches or projections. Owner/projection invalidations and share session changes re-render from active-profile inputs and discard late results from previous sessions.

## Error Paths and Edge Cases

- Offline or provider failure: market facts show stale/unavailable labels; personal totals and budgeting remain usable; dependent capital is incomplete from Accounts; no synthetic zero price.
- Missing or unverified equity classification: use Other when verified and eligible; unverified instruments are not priced; index absence does not remove a verified listing or imply exchange-wide coverage.
- Missing selected weight: omit the entry from that ranking or show fewer than four equities; never zero-fill a missing weight or fetch a private quantity.
- Support hidden or ineligible: no support placeholder; share square stays available; no Support payment or destination action originates from Dashboard.
- Banner height changes: square side and height remeasure from the rendered banner; no nested control is introduced; no page-wide overflow at long translations, zoom, or small windows.
- Pending conversion or missing historical observation: share metric and cumulative chart show a gap/unavailable state, never zero; closing capital is not inferred from cash flow.
- Long or negative amounts: values keep signs and exact owner display precision, wrap or scale inside the preview, and remain accessible.
- No selected metrics or all required content unavailable: export disabled with an explanation; no empty or fabricated PNG.
- Logout or profile switch during preview: preview closes and clears; late results are rejected; no leaked metric, label, or support state.
- Stale profile or owner data: discard late projections; show only active-profile values and owner completeness labels.
- Empty/new profile or no market cache: honest empty/unavailable labels; no fabricated chart, price, or zero capital claim.

## Open Decisions and Review Items

- **OQ-004 calendar/time-zone policy**: Period labels and capital dates come from owning capabilities; selected-period boundaries for share previews follow the same calendar contract.
- **OQ-009 provider rights and coverage**: Sector classifications and turnover facts require reviewed provider permission; no provider access or redistribution is assumed.
- **OQ-010 crypto roster/identity**: Crypto map membership depends on verified identities and networks; GRAM/TON remains unresolved.
- **OQ-011 bond conventions**: Unsupported bonds are not valued or shown as priced tiles.
- **Forecast and near-limit defaults**: The R5.1 85% near-limit threshold, projection heuristic, and exact map ranking/tile breakpoints are reviewable engineering defaults to calibrate with planning owners; no category-name hard-coding or mechanical one-off rent forecast is permitted.
- **Share periods and PNG defaults**: Suggested period presets and 1080px square size are defaults, not fixed policy; the final preview layout and disclosure wording require design review.
- **Theme details**: Personalization owns exact palette, typography, motion, and contrast values; Dashboard owns semantic roles and accessible behavior.

## Alternatives Considered

- Show a Budget progress bar on Home: rejected by R5.1; Home presents compact actual/plan/delta/coverage values while detailed inline feedback stays in Planning.
- Keep attention items as a vertical list: rejected; R5.1 requires a compact single scrolling row with all input methods.
- Enforce a one-per-sector top-four equity map: rejected; R5.1 uses global weight with no sector quota.
- Assume index constituents represent the whole exchange or guess sector families: rejected; verified provider mappings plus Other preserve coverage honesty.
- Fill missing weights/values with zero: rejected; it changes ranking and misstates financial completeness.
- Reserve a static Support placeholder or embed Support content inside Dashboard: rejected; Support owns content/height and Dashboard owns the share square.
- Let Dashboard encode the PNG or let Data Exchange rebuild preview values independently: rejected; one allowlisted snapshot is passed to Data Exchange for exact parity.
- Screenshot the desktop, upload, or auto-post: rejected by local-only share privacy.

## Testing Strategy (Planned)

- Synthetic owner projections for capital periods, personal rows, completeness, pending conversions, and rounding; verify no progress bar, no local recalculation, and 720x480 overflow safety.
- Attention-card tests for observed overrun versus forecast risk, single-row keyboard/arrow/touch scrolling, edge disable/hide, focus retention, navigation, and no auto-fix; use R5.1 defaults as provisional fixtures.
- Equity-map tests with synthetic verified classifications: multiple top-four equities in one industry, weighting changes between turnover and position value, missing weight exclusion, independent map toggles, expanded nine-family plus Other grouping, sector filter, empty/stale states, and no index-coverage assumption.
- Support/share geometry tests at two banner heights, long localized copy, support hidden, whole-surface opening, single accessible action, and no nested or placeholder control.
- Share preview tests for each metric's owner source, period/preset flexibility, optional cumulative chart, gaps and missing conversion, long and negative values, allowlist inspection, disabled export, preview/PNG parity, disclosure, and clearing on logout/profile switch.
- Accessibility tests for keyboard/table alternatives, non-color cues, focus order, zoom, long labels, and reduced motion across themes; all providers are stubbed and no live network or real data is used. No M1 test has run.
