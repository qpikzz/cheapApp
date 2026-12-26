# Proposal: add-dashboard

## Why

CheapApp needs a fixed, desktop-first Home that leads with the user's own money and separates it from optional market context. Users must see capital history, current-month income and expenses, plan, actual delta, reserve coverage, and actionable attention items without hidden placeholders. R5.1 refines the Home composition, compact forecast-aware attention cards, equity map hierarchy and weighting, and a quiet share square beside the support banner. Q15 fixes the MVP layout, A08 confines overrun alert banners to Home, and A21 keeps personal features usable when feeds fail.

## What Changes

- Provide a fixed personal-first Home layout with a separate market section and a support/share row at the fixed bottom, stable across profiles and themes.
- Show capital history from Accounts daily observations with week/month/year switching from the period label and a precise compact point tooltip, keeping the current monthly budget separate.
- Present income and signed red expenses together with plan, actual delta, and reserve coverage, with no Home budget progress bar, while preserving owner completeness, pending-conversion, and aggregate-rounding contracts.
- Replace plain issue lists with compact horizontal attention cards for observed overrun, projected risk, pending conversions, incomplete capital or reserves, and stale feeds; the single row supports touchpad, touch, arrow controls, and keyboard, distinguishes forecast from observed overspend, and navigates to matching data without auto-fixing or hiding values.
- Keep overrun alert banners exclusive to Home and non-blocking; subtle inline Planning color feedback is not an alert banner.
- Show key rate, currencies, precious metals, IMOEX, top-four equity map, expanded nine-family-plus-Other equity map, and crypto map with full provenance, independent equity/crypto visibility, turnover versus position-value weighting, sector filtering, and honest stale, partial, empty, and offline states.
- Place one quiet square share control beside the support banner, with square sides equal to the rendered banner height, the whole surface opening preview, and sharing still available when support is hidden.
- Add a local share preview with period choice, independent metric options, optional cumulative-delta chart, owner-supplied values, labels and gaps, no inferred closing capital, no zero substitution, export parity with data-exchange, and no content outside the allowlisted snapshot.
- Clear share previews and transient state on logout or profile switch, keep share output local, and disable export when no content is selected.
- Update OpenSpec and project documentation only; do not implement UI, domain code, provider calls, or tests during this Phase 5 pass.

## Capabilities

### New Capabilities

- `dashboard`: Fixed Home composition, capital controls, compact attention cards, Home-only overrun banners, completeness and freshness presentation, equity maps and share preview, support/share row ownership, accessible alternatives, and offline behavior.

## Non-Goals

- No independent recalculation of capital, period changes, conversions, plan comparison, recommendations, coverage, sector classification, weighting facts, or market metrics; owners provide projections.
- No direct provider requests, cache mutations, financial writes, transfers, automatic fixes, or provider permission expansion.
- No Support eligibility, banner content, service destinations, payment processing, or subscription logic; `add-support` owns those.
- No PNG rendering, encoding, or save implementation in Dashboard; `add-data-exchange` owns rendering from the Dashboard-approved snapshot and local save outcomes.
- No public links, auto-posting, desktop screenshots, hidden text layers, identifiers, private paths, AI context, or raw transaction details in share output.
- No layout customization, fabricated market data, or current claims for stale or unavailable feeds.

## Dependencies

- Owner decisions Q15/Q16/Q19; acceptance A08, A19, A21, A22; R5.1 desktop reference; R1-R4 corrections including the accepted DEC-014/IR-002 selected-period anchor consumed through Budget Summary.
- `add-accounts` for capital from daily observations, period changes, shares, account charts, and completeness flags.
- `add-statement` and `add-currencies` for income, signed expenses, conversions, pending status, and aggregate totals.
- `add-planning` for plan status, attention/risk status, inline feedback, and Home-only overrun status.
- `add-budget-summary` for actual/planned comparison, reserve selection and coverage, allocation shares, recommendations, and actual-delta series.
- `add-market-data` and `add-holdings` for market facts, verified sector families, turnover, local equity position-value inputs, provenance, and freshness.
- `add-personalization` for themes, accessibility conventions, support/share row tokens, and fixed shell styling.
- `add-data-exchange` for PNG rendering/encoding and local save outcomes from the share snapshot.
- `add-support` for banner content, rendered height, eligibility, and reminder preferences beside the Dashboard-owned share square.
- `add-profiles` and `add-profile-storage` for preference isolation, session cleanup, and encrypted persistence.
- Open decisions OQ-004 calendar policy, OQ-009 provider rights/coverage, OQ-010 crypto identity, and OQ-011 bond conventions.

## Impact

Future M1d implementation adds the fixed Home composition, capital plot controls, attention cards, market and equity-map presentation, share square, local share preview, and accessible alternatives. Dashboard consumes owner projections and caches without adding calculation or network code. This change updates OpenSpec and project documentation only. Planned tests use synthetic projections, owner weight inputs, and cache fixtures with simulated outages, never live providers or real financial data.
