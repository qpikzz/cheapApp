# Proposal: add-holdings

## Why

Brokerage and crypto accounts cannot be represented by a single manually typed portfolio total without losing quantity history and price transparency. CheapApp needs dated asset quantities, stable instrument identity, normalized price units, dated valuations, and custom assets with manual prices. Owner decisions Q06 and Q07 limit MVP holdings to valuation and capital history and explicitly allow custom assets with manual prices.

## What Changes

- Add positions for brokerage and crypto accounts with stable asset identity, quote currency, dated quantity observations, and account ownership.
- Support MOEX shares, federal government bonds, funds, supported crypto tokens, and custom assets, with optional asset lookup and manual fallback.
- Normalize individual shares versus lots and percent-of-face bond quotations from cash prices before multiplying quantity by unit price.
- Store manual price facts with effective dates and consume optional provider quotes through Market data's dated freshness/provenance contract without transmitting holdings or account data.
- Mark stale, missing, unsupported, or non-convertible valuations visibly and make affected capital incomplete without synthetic zero prices; evaluate completeness in order so unknown quantity remains unknown, known zero quantity contributes zero without a quote or FX, and only positive quantities require valid price and conversion.
- Keep price, quantity, and exchange-rate changes out of income and expense; no trade ledger, cost basis, tax engine, or realized-return accounting is added.
- Supply the active profile's local per-equity position-value inputs for Market Data's turnover-versus-position-value weighting: aggregate verified equity positions by instrument at the selected valuation date through complete Currencies conversion, mark or exclude incomplete/stale positions rather than treating them as zero, and never transmit quantities or account values to providers.
- Reconcile the R5.1 equity-weighting input and ownership boundary with Market Data, Dashboard, and Accounts while preserving all dated quantity, price, valuation, privacy, and income-separation rules.
- Do not implement holdings code or tests during this Phase 5 documentation update.

## Capabilities

### New Capabilities

- `holdings`: Dated positions and quantities for brokerage and crypto accounts, instrument identity and custom assets, manual/provider price facts, unit normalization, local per-equity position-value weighting inputs, valuation and historical capital views, incomplete/stale handling, and bond convention guardrails.

## Non-Goals

- No manual portfolio-total input and no automatic balance changes from quantity updates.
- No trade ledger, purchase lots for tax, cost basis, realized return, dividends accounting, tax engine, or investment-income statement rows.
- No live provider requests or provider protocol implementation in this change; Market data owns network adapters and caches.
- No fabricated intraday prices, guessed provider mappings, short positions, or unsupported bond calculations.
- No market-map classification, turnover calculation, eligibility policy, or provider weighting decision in Holdings; Market Data owns those and consumes Holdings' local position-value input. No position-value totals are sent to providers.

## Dependencies

- Owner decisions Q06 and Q07 and acceptance examples A11 and A21; R5.1 market equity-map weighting inputs.
- `add-accounts` owns brokerage/crypto account identity, account aggregation, net worth, and chart presentation.
- `add-currencies` owns dated quote-to-base/display conversion, precision, and missing-rate handling.
- `add-market-data` owns optional provider transport, legal review, rate limits, caching, freshness, classification, eligibility, returns, and weighting computation; Holdings consumes quote facts and supplies local per-equity position values.
- `add-dashboard` consumes holding/capital values, market maps, and incomplete flags; `add-personalization` supplies locale, themes, accessibility, and shell context.
- `add-profile-storage` and `add-profiles` provide encrypted persistence and session isolation.
- Open decisions OQ-009 provider legal terms/coverage, OQ-010 crypto asset roster and identities, OQ-011 bond valuation conventions, and OQ-004 calendar policy.

## Impact

Future M1d implementation adds instrument records, position quantity observations, manual price observations, local per-equity position-value aggregates for weighting inputs, valuation projections, asset lookup UI contracts, and integration with Market Data, Accounts, and Dashboard. This change updates OpenSpec and project documentation only. Planned tests use synthetic instruments, quantities, prices, dates, and rates; provider outages and weight exclusion are simulated without network calls or transmitted holdings.
