# Tasks: add-dashboard

All tasks are planned M1d work and remain unchecked. No Dashboard code, provider calls, or M1 tests exist during the Phase 5 documentation pass.

## 1. Fixed Home layout and personal summary

- [ ] 1.1 Implement the fixed R5.1 Home order: personal summary first, attention cards, separate market section, and support/share row at the bottom; verify order is stable across profiles, themes, and support visibility.
- [ ] 1.2 Implement capital history from Accounts daily observations and a week/month/year period switch from the period label; verify the current monthly budget stays separate and the compact plot tooltip shows date/value with no left axis or vertical hover bands.
- [ ] 1.3 Implement the personal summary with income and signed red expenses together, plan, actual delta, reserve coverage, and completeness; verify no Home budget progress bar appears and missing limits remain distinct from intentional zeros.
- [ ] 1.4 Verify Home reads owner projections without mutating accounts, Statement, plans, shares, reserve selections, market cache, or share data and without direct provider requests.

## 2. Attention cards, Home-only overrun, and completeness

- [ ] 2.1 Implement compact horizontal attention cards for owner statuses and single-row scrolling by touchpad, touch, arrow controls, and keyboard; verify movement controls hide when unnecessary, disable at edges, focus stays stable, and page-wide overflow does not occur.
- [ ] 2.2 Distinguish observed overrun from projected risk in card labels, navigate to matching data, and keep cards non-blocking and non-mutating; treat R5.1's 85% threshold and projection heuristic as provisional engineering defaults without category-name hard-coding or mechanical one-off rent forecasting.
- [ ] 2.3 Verify A08: a 6,000 expense against a 5,000 limit saves normally, Home shows the overrun card, Statement and Planning show no overrun alert banner, inline Planning color is not a banner, and no plan or money changes.
- [ ] 2.4 Verify pending actuals do not produce a definitive overrun, missing reserve capital leaves complete actual delta/recommendations usable, and confirmed zero expense cases use owner wording rather than numeric zero substitution.
- [ ] 2.5 Verify pending conversions hide final surplus/top-ups on Home: RUB 10,000 complete income plus USD 100 pending expense shows incomplete status; manual RUB 90 resolves to RUB 9,000 expense and RUB 1,000 delta once without account changes.
- [ ] 2.6 Verify aggregate rounding: RUB 200 income and two USD 1 expenses at RUB 90.125 each display rows of RUB 90.13 while Home shows combined expense RUB 180.25 and distributable surplus RUB 19.75, agreeing with owners and explaining the one-kopeck difference.
- [ ] 2.7 Verify R3 coverage cases with 120,000 RUB reserves and 50,000 RUB expenses: pending income alone leaves primary coverage 2.4 months; pending selected-month expenses keep reserves visible with primary incomplete; pending historical expenses make only secondary coverage incomplete.

## 3. Market section and equity maps

- [ ] 3.1 Compose key rate, currencies including USD, precious metals, IMOEX, and separate equity/crypto maps with value, units, period/effective time, source, retrieval time, delay, and freshness labels; verify stale, partial, empty, and offline states without synthetic zero or current claims.
- [ ] 3.2 Implement independent per-profile equity and crypto map visibility toggles; verify disabling one map leaves the other map and all market metrics intact.
- [ ] 3.3 Implement the compact equity map showing at most four highest-weight eligible equities globally, or fewer if incomplete, with no sector labels or one-per-sector quota; verify multiple top-four equities can share one industry.
- [ ] 3.4 Consume owner-supplied turnover and local Holdings position-value weights for the selected weighting without recalculating them; verify switching weighting re-ranks equity entries, map toggles stay unchanged, and missing required weights exclude entries rather than becoming zero.
- [ ] 3.5 Implement the expanded all-sector map grouped into the nine sector families plus Other from verified Market Data mappings, with all-sector and individual-sector filtering and return/source/timestamp/period/empty/stale states; verify index membership is not assumed to cover the exchange and unmapped entries use Other.
- [ ] 3.6 Verify unverified crypto identities (including GRAM/TON), unsupported bond valuations, and stale/partial facts are not presented as priced current data; verify A21 keeps personal totals visible with cached facts showing age/source.

## 4. Support/share square, share preview, and privacy

- [ ] 4.1 Implement the single quiet square share control beside the Support banner with width and height equal to rendered banner height, whole-surface opening, one accessible action, and no nested share control; verify equal sizing at two banner heights.
- [ ] 4.2 Verify support hidden or ineligible leaves the share square operable with no empty placeholder or displaced personal/market blocks; verify long localized content, zoom, resize, and remeasurement do not loop or overflow.
- [ ] 4.3 Implement the local share preview with a period chooser whose suggested presets are not fixed restrictions and independent options for income, expenses, closing balance, capital change, actual delta, and optional cumulative-delta chart; source each metric from its owning capability.
- [ ] 4.4 Verify preview labels dates, currency, metric meaning, and gaps; unavailable conversions or missing observations never become zero and closing capital is not inferred from cash flow; long and negative values remain readable and accessible.
- [ ] 4.5 Build the allowlisted share snapshot for Data Exchange and verify preview/PNG parity, disabled export when no selected content exists, and exclusion of raw transactions, identifiers, private paths, AI context, and hidden layers; do not render or encode the PNG in Dashboard.
- [ ] 4.6 Verify disclosure covers unencrypted output and derived-pattern risk; verify no upload, auto-post, desktop screenshot, public link, or external transmission occurs.
- [ ] 4.7 Verify preview, selected metrics, and pending share work clear on logout/profile switch and late results are rejected; verify transient overlays and previous-profile data do not appear.

## 5. Accessibility, integration, and review

- [ ] 5.1 Provide keyboard-accessible text/table alternatives and non-color cues for every chart, map, attention card, warning, and status; verify focus order, accessible names, no hover-only information, zoom, and reduced motion across themes.
- [ ] 5.2 Add synthetic tests for owner projections, attention cards, equity maps, support/share geometry, share preview/gaps/allowlist, and accessibility; use only stubs and fixtures, never live providers or real financial data.
- [ ] 5.3 Integrate Support-owned eligibility/content with Dashboard's share square and Data Exchange's PNG renderer without duplicating definitions; verify A19 remains Support-owned and preview/export share one snapshot.
- [ ] 5.4 Verify profile-switch cancellation and stale projection rejection so no previous-profile values or share state appear in the destination profile.
- [ ] 5.5 Update traceability, roadmap, memory, design-system, and project documentation with actual implementation and test evidence when work begins; do not mark planned scenarios as executed.
- [ ] 5.6 Run strict OpenSpec validation after documentation or implementation edits and stop for human review before implementation, staging, committing, pushing, or archiving.
