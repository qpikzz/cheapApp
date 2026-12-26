# Spec Delta: dashboard

## Purpose

Define CheapApp's fixed Home Dashboard for R5.1: personal-first capital and budget status, horizontal attention cards, market provenance and equity maps, a support-adjacent share square and local share preview, completeness and rounding contracts, offline resilience, accessibility, and honest share/export boundaries.

## ADDED Requirements

### Requirement: Fixed Home layout and ownership boundary

Dashboard SHALL provide a fixed M1 Home layout with a personal summary section first, a separate market section afterward, and a support/share row at the fixed bottom. Section order MUST remain stable across profiles and themes. Dashboard MUST NOT perform provider calls, recalculate owner formulas, mutate financial records, or execute transfers.

#### Scenario: Home keeps personal and market sections fixed across profiles and themes

- **WHEN** the user opens Home, switches profiles, or changes visual themes
- **THEN** the personal section remains first, the market section follows in the same block order, the support/share row stays at its fixed bottom position, and Dashboard performs no data mutation or provider request

#### Scenario: Home reads owner projections without rewriting data

- **WHEN** the user navigates or reloads Home
- **THEN** capital, spending, planning, summary, share, and market values come from owning capability contracts and no account, Statement, plan, share, reserve selection, or cache is modified by Dashboard

### Requirement: Capital history, period control, and compact plot interaction

Home SHALL derive capital history only from Accounts daily account observations and SHALL let the user switch the capital period among week, month, and year from its period label without changing the separate current monthly budget. The capital line graph MUST use a precise compact point tooltip showing date and value, with no left numeric axis or vertical hover bands.

#### Scenario: Capital period switch stays independent of the monthly budget

- **WHEN** the user switches the capital period label among week, month, and year
- **THEN** the capital chart and period change use Accounts daily observations for the selected period while the separate current monthly budget values and period remain unchanged

#### Scenario: Capital plot uses a precise point tooltip without axis or bands

- **WHEN** the user inspects a capital observation by pointer or keyboard focus
- **THEN** the compact tooltip shows that point's date and value, no left numeric axis or vertical hover bands appear, and the same values remain reachable from an accessible text or table alternative

### Requirement: Personal summary and current-month status

Home SHALL lead with total capital, period change, current-month spending, and planning status. Its personal summary MUST show actual income and signed red expenses together with plan, actual delta, and reserve coverage, and MUST keep the current monthly budget separate; Dashboard MUST NOT render a Home budget progress bar. Every value MUST carry owner-supplied period or date and completeness labels.

#### Scenario: Personal summary uses labeled owner projections

- **WHEN** current-month actuals, account values, and plans exist for the active profile
- **THEN** Home shows total capital, period change with its period label, income and signed red expenses together with plan, actual delta, reserve coverage, and planning status with owner completeness labels

#### Scenario: Home omits a budget progress bar and keeps completeness visible

- **WHEN** Home renders a current monthly budget with available or incomplete actuals
- **THEN** no budget progress bar appears on Home, and missing, pending, or complete status comes from the owning capability rather than an inferred progress percentage

#### Scenario: Missing limits and intentional zeros stay distinct on Home

- **WHEN** Planning supplies one category with a missing limit and another with an intentional zero limit and spending
- **THEN** Home preserves those distinct statuses, shows no overrun for the missing limit, and reflects the set zero limit without inventing values

### Requirement: Actionable attention cards and horizontal navigation

Home SHALL present owner statuses such as observed overrun, projected risk, pending conversions, incomplete capital or reserves, and stale feeds as compact horizontal cards. One row MUST scroll by touchpad, touch, arrow controls, and keyboard without page-wide overflow; controls hide when unnecessary, disable at edges, and retain focus. Cards MUST distinguish forecast from observed facts, navigate to matching data, and never auto-fix or hide values.

#### Scenario: Attention cards distinguish projected risk from observed overrun

- **WHEN** Home receives a completed overrun status and a separate forecast risk status from Planning
- **THEN** the observed-overrun card reports actual spending against the target and the projected-risk card is labeled as a forecast, and their statuses are not presented as the same fact

#### Scenario: Attention row scrolls by keyboard and controls without overflow

- **WHEN** enough attention cards exist to overflow the single horizontal row
- **THEN** touchpad, touch, arrow controls, and keyboard scroll the row, unusable movement controls are hidden, edge controls are disabled, focus stays on a valid card or control, and the page gains no horizontal scrollbar

#### Scenario: Attention items identify issues without hiding values

- **WHEN** a pending conversion, missing reserve value, or stale market feed exists
- **THEN** Home lists the relevant card with its affected area or period while keeping known values visible and accessible, navigating to matching data without an automatic fix or write

### Requirement: Budget overrun warnings appear only on Home

Home SHALL display budget overrun alert banners from Planning's complete overrun status and MUST be the only screen that presents such banners. Subtle inline Planning cell colors and hover or focus differences are not alert banners. Overrun alerts MUST NOT block expense entry or save, alter plan targets, auto-reassign budgets, or move money.

#### Scenario: A08 overrun warning appears only on Home and expense remains valid

- **WHEN** a category has a 5,000 plan limit and the user records a 6,000 expense
- **THEN** the expense saves normally, Home shows the overrun attention card from Planning, Statement and Planning show no overrun alert banner, and no plan target or money changes

#### Scenario: Incomplete actuals produce no definitive overrun warning

- **WHEN** spending against a category includes a valid pending-conversion actual
- **THEN** Home shows an incomplete status rather than a final overrun warning until the conversion resolves

### Requirement: Capital and reserve completeness are independent

Home SHALL display Accounts capital completeness and Budget Summary reserve coverage results with owner-supplied completeness flags, without recalculating coverage or deriving its completeness from unrelated income or reserve flags. Each coverage failure MUST appear as incomplete or unavailable, never as numeric zero or "No expenses", while unaffected owner values, actual delta, and eligible recommendations remain visible.

#### Scenario: Missing reserve capital leaves complete personal values usable

- **WHEN** selected reserves that total 120,000 RUB become unavailable while actual income 80,000 RUB and selected-month expenses 50,000 RUB are complete and allocation shares total 100%
- **THEN** Home marks reserve coverage unavailable or incomplete without showing zero reserve capital, and shows complete actual delta 30,000 RUB and eligible recommendations

#### Scenario: Pending expenses make coverage incomplete, not No expenses

- **WHEN** selected reserves are 120,000 RUB and selected-month expenses that are otherwise 50,000 RUB include a pending conversion
- **THEN** Home keeps the known 120,000 RUB reserves visible, marks primary coverage incomplete, and never shows zero or "No expenses"

#### Scenario: Pending income only leaves complete primary coverage visible

- **WHEN** selected reserves are 120,000 RUB, selected-month expenses are complete at 50,000 RUB, and only income conversion is pending
- **THEN** Home shows primary coverage 2.4 months, marks actual delta incomplete, and shows no final recommendations

#### Scenario: Pending historical expense makes only secondary coverage incomplete

- **WHEN** selected reserves are 120,000 RUB, selected-month expenses are complete at 50,000 RUB, and a pending expense affects only the historical average window
- **THEN** Home keeps valid primary coverage 2.4 months visible and marks only secondary coverage incomplete

### Requirement: Pending conversions do not create final surplus on Home

Home MUST consume pending conversion statuses and MUST NOT present known partial income or expense subtotals as final surplus or an allocation basis. Known partial totals MUST show explicit incomplete status; resolving a pending row with an explicit valid rate MUST refresh affected Home projections once with no account mutation.

#### Scenario: Pending conversion hides final surplus on Home

- **WHEN** a RUB-based month has RUB 10,000 complete income and a valid USD 100 expense pending conversion, then the user supplies manual RUB 90 per USD
- **THEN** before resolution Home shows known RUB 10,000 income with incomplete expense and actual delta and no final surplus or recommended top-up; after resolution Home refreshes once to expense RUB 9,000 and actual delta RUB 1,000 with no account mutation or duplicate row

### Requirement: Aggregate rounding agreement across Home and owners

Home MUST display aggregate personal amounts computed once from exact unrounded facts by owning capabilities and agreed with Statement, Planning, and Budget Summary. Dashboard MUST NOT sum displayed rounded rows and MUST visibly explain any one-minor-unit difference from displayed row sums.

#### Scenario: Home agrees on aggregate surplus and explains one-kopeck difference

- **WHEN** a RUB month has RUB 200 income and two USD 1 expenses at RUB 90.125 per USD, each displayed as RUB 90.13
- **THEN** Home shows combined expense RUB 180.25 and distributable surplus RUB 19.75, agrees with Statement, Planning, and Budget Summary, and visibly explains the one-kopeck difference from the displayed row sum

### Requirement: Separate market section with complete provenance

The separate market section SHALL show the central bank key rate, USD and other relevant currencies, precious metals, IMOEX, and distinct MOEX equity and crypto map blocks from Market Data. Every metric MUST carry value, quote currency or units, period or effective time, provider source, retrieval time, provider delay, and freshness status; equity and crypto map visibility MUST be independently toggleable per profile.

#### Scenario: Market metrics show value, period, source, and freshness

- **WHEN** valid market facts are available for the profile
- **THEN** Home displays key rate, currencies including USD, precious metals, IMOEX, and separate labeled equity and crypto map blocks, each with its value or unit, period or effective time, provider source, retrieval time, delay, and freshness label

#### Scenario: Equity and crypto maps toggle independently

- **WHEN** the user disables the equity map while keeping the crypto map enabled, or the reverse
- **THEN** only the disabled map and its block disappear, the other map and all market metrics remain, and each profile retains its own independent visibility choices

### Requirement: Top-four equity map and selected weighting

Home SHALL show at most the four highest-weight eligible equities globally with no sector labels or one-per-sector quota, or fewer when fewer are complete. Ranking MUST use either turnover or position-value weighting selected independently of map toggles and supplied by owners; missing weights exclude an entry rather than becoming zero.

#### Scenario: Multiple top-four equities can share one industry

- **WHEN** five eligible equities have valid weights and the four highest-weight equities all belong to the same sector family
- **THEN** Home shows those four equities and no other equity, with no sector labels and no one-per-sector quota

#### Scenario: Changed weighting re-ranks eligible equities

- **WHEN** the user switches the equity weighting between turnover and position value for the same eligible universe
- **THEN** the top-four membership and tile sizing use the selected owner-supplied weighting, while map visibility preferences stay unchanged and no formula is recalculated by Dashboard

#### Scenario: Missing weight excludes an entry rather than becoming zero

- **WHEN** one eligible equity lacks a complete turnover or position-value weight needed for the selected weighting while other entries are complete
- **THEN** Home omits that entry from the ranked map, or shows fewer than four entries, and never treats the missing weight as zero participation

### Requirement: Expanded sector map and filtering

An expanded all-sector equity map SHALL group verified instruments into financials, oil and gas, IT and telecom, metals and mining, electric utilities, consumer, chemicals and petrochemicals, real estate and construction, transport, and Other for unmapped instruments. It SHALL support all-sector and individual-sector filtering with return, source, timestamp, period, empty, and stale states from Market Data, and MUST NOT assume index constituents cover the exchange.

#### Scenario: Expanded map shows sector families and unmapped Other

- **WHEN** the user expands the all-sector equity map with verified instruments across multiple families and an instrument without a verified family
- **THEN** the map groups instruments into the named sector families and Other, preserves each entry's return and provenance, and does not invent a family for the unmapped instrument

#### Scenario: Individual sector filter preserves provenance and empty or stale states

- **WHEN** the user filters the expanded map to one sector family that has only stale data or no eligible instruments
- **THEN** the filtered view shows available return, source, timestamp, period, and stale or empty state without fabricating entries or assuming every exchange listing is present in an index

### Requirement: Unverified instruments and unsupported valuations are not priced

Home MUST show priced market tiles or map entities only from verified provider identities and metrics. Unverified crypto token identities or networks (including the GRAM/TON discrepancy under OQ-010) and unsupported bond valuations (OQ-011) MUST NOT receive guessed prices or synthetic tiles.

#### Scenario: Unverified token or unsupported bond is excluded from priced tiles

- **WHEN** a crypto token identity or network is unverified or a bond valuation convention is unsupported
- **THEN** Home does not show a guessed or synthetic price or tile for it, labels the related metric unavailable or excluded where relevant, and manual or custom asset usage remains unaffected

### Requirement: Stale, partial, and offline market states keep personal data usable

Home SHALL label stale or partial market facts with age and provenance and MUST NOT present them as current. In offline or unavailable-feed conditions, cached valid facts may appear with age and staleness labels, metrics with no usable cache MUST show unavailable or incomplete, and all personal totals and budgeting MUST remain usable with no synthetic zero prices.

#### Scenario: A21 offline Home keeps personal totals visible

- **WHEN** the network is disabled and a holding has no usable quote
- **THEN** Home keeps personal totals and budgeting usable, marks dependent capital as incomplete from Accounts, shows unavailable or stale-cached market states with age and source labels, and displays no synthetic zero price

#### Scenario: Stale or partial market fact is labeled honestly

- **WHEN** a market fact exceeds the freshness policy or comes from a partial response
- **THEN** Home labels it stale or partial with age, effective and retrieval times, delay, and source, never claiming it is current, and fills no missing item with a placeholder price

### Requirement: Keyboard-accessible alternatives and non-color cues

Every chart, map, positive or negative state, warning, attention card, and stale or incomplete status SHALL provide keyboard-accessible textual or tabular alternatives and non-color cues. Hover MUST NOT be the only access to values, period, source, or freshness; focus and readable monetary columns MUST remain accessible across themes.

#### Scenario: Keyboard-only navigation reaches market values and warnings

- **WHEN** a user navigates Home using only the keyboard and screen reader
- **THEN** focus reaches each market metric, map data table or list, attention card, and warning showing instrument, value or change, source, period, and freshness, and positive or negative states are conveyed by text or signs rather than color alone

#### Scenario: Map values are not color-only

- **WHEN** map tiles show positive or negative changes
- **THEN** each accessible tile or table row includes signed or labeled change text in addition to any color, so meaning does not depend on theme color

### Requirement: Home share square and support coexistence

Home SHALL place one quiet square control beside the support banner to open share preview. The square's width and height MUST equal the rendered support banner height, the entire square MUST be the only share action, and no nested share action may exist. When support is hidden or ineligible, the square MUST remain available without an empty support placeholder or displacement of other Home blocks.

#### Scenario: Share square matches different support banner heights

- **WHEN** the support banner renders at two different heights because of theme typography or wrapped localized content
- **THEN** the adjacent share control is a square whose width and height equal the rendered banner height in both cases, and its entire surface opens share preview once

#### Scenario: Support hidden leaves Home sharing available

- **WHEN** support is hidden, ineligible, or not configured while Home has shareable data
- **THEN** no support content or empty placeholder remains, the share square is still operable in the support/share row, and the personal and market blocks keep their positions

#### Scenario: Share square exposes one accessible action

- **WHEN** a keyboard or screen-reader user reaches the share square
- **THEN** it exposes one accessible name and tooltip, opens preview with Enter or Space, and contains no nested interactive share control

### Requirement: Local share preview options and owner data

Share SHALL open a local preview with a user-chosen period and independent options for income, expenses, closing balance, capital change, actual delta, and an optional cumulative-delta chart. Values MUST come from owning capabilities for the selected period, label dates, currency, metric meaning, and gaps, and MUST NOT infer closing capital or replace unavailable data with zero. Suggested period presets MUST NOT restrict other period choices.

#### Scenario: Share preview reflects selected-period owner values with labels

- **WHEN** the user opens share preview and selects a period with income, expenses, closing capital, capital change, and actual delta available
- **THEN** each selected metric displays its owner-supplied value for that period with dates, currency, and metric meaning, and deselecting a metric removes it without changing the others

#### Scenario: Unavailable conversion or observation is a labeled gap

- **WHEN** a selected-period metric or closing capital depends on a pending conversion or missing historical observation
- **THEN** the preview marks that metric unavailable or shows the applicable gap, never substitutes zero, and never infers closing capital from cash flow

#### Scenario: Long amounts and negative values remain readable

- **WHEN** selected values include long digit strings or negative deltas
- **THEN** the preview preserves signs and exact displayed values, wraps or scales within the preview without clipping meaning, and exposes the full values accessibly

#### Scenario: Cumulative delta chart is optional and respects gaps

- **WHEN** the user enables the optional compact cumulative-delta chart for a period with a missing or incomplete component
- **THEN** the chart uses the owner supplied series, labels the affected gap or unavailable state, and still omits no selected metric explanation required for meaning

### Requirement: Share preview parity, export gating, and session cleanup

Share preview SHALL match the exact snapshot passed for local PNG export and MUST disable export when no selected content is available. Preview state MUST be session-scoped and clear on logout or profile switch. Dashboard MUST NOT upload, auto-post, screenshot the desktop, or include raw transactions, identifiers, private paths, or AI context in a share snapshot.

#### Scenario: No selected content disables export

- **WHEN** the user deselects every metric or all required data for selected metrics is unavailable
- **THEN** local PNG export is disabled with an explanation and no empty, zero-filled, or fabricated image is produced

#### Scenario: Preview clears on logout or profile switch

- **WHEN** share preview is open and the user logs out or switches profiles
- **THEN** the preview closes and is cleared, any late data result is rejected, and no previous-profile share state appears in the destination profile

#### Scenario: Preview and encoded export share one allowlisted snapshot

- **WHEN** the user exports a valid current preview through data-exchange
- **THEN** the encoded PNG uses the same period, metric choices, owner values, labels, currency, and gaps shown in the preview and no fields outside the share snapshot allowlist
