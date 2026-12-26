# Tasks: add-holdings

All tasks are planned M1d work and remain unchecked. No holdings code or M1 tests exist during Phase 5 documentation reconciliation.

## 1. Instrument identity and position model

- [ ] 1.1 Define instrument records with stable ID, display name, asset kind, quote currency, unit convention, and optional verified provider mappings; add validation tests for all supported asset categories and custom assets.
- [ ] 1.2 Define positions linking brokerage/crypto accounts to instruments and reject position creation on other account types; add tests for account-type boundary and stable relationship IDs.
- [ ] 1.3 Implement asset lookup fallback: unknown instruments never receive guessed provider IDs/prices, custom assets require no provider, and crypto identities/networks are only enabled after verified mapping.

## 2. Quantity observations and unit normalization

- [ ] 2.1 Store dated quantity observations with exact decimal quantity, entered unit, lot-size snapshot, and canonical units; verify fractional quantities, zero quantity, nonnegative validation, and same-day replacement, including that known zero quantity values exactly zero with no quote or FX.
- [ ] 2.2 Resolve effective quantity on or before valuation date, unknown before first observation, and recompute corrections only through the next actual quantity observation; verify historical quantities are not retroactively replaced by later values.
- [ ] 2.3 Verify lot normalization: 2 lots of 10 shares at 100 per share yields 2,000, fractional 0.5 share at 1,200 yields 600, and per-unit/lot unit mismatches are rejected or normalized without guessing.
- [ ] 2.4 Keep bond valuation unsupported until OQ-011 defines nominal value, accrued interest, percent-of-face pricing, and rounding; verify bonds are visibly marked and never get a fabricated valuation.

## 3. Price facts and Market data boundary

- [ ] 3.1 Store manual price facts with instrument ID, quote currency, unit convention, exact price, effective date, source, and freshness metadata; verify manual override precedence on applicable dates and no future price use.
- [ ] 3.2 Define the narrow quote request/response contract with Market data including provider, instrument ID, quote currency, unit, effective/retrieval times, delay, and freshness; verify Holdings performs no provider network calls itself.
- [ ] 3.3 Verify optional/disabled network, provider outage, timeout, invalid payload, and partial cache behavior: manual prices and other features stay usable, valid cache is retained per policy, stale data is flagged, and no holdings quantities/balances/statement rows/filenames/credentials are sent to providers.
- [ ] 3.4 Verify freshness/staleness policy and rejection of missing unit/source metadata; no quote is guessed from symbol/name.

## 4. Valuation, incomplete capital, and income separation

- [ ] 4.1 Implement exact-decimal position valuation as normalized quantity times normalized price in quote currency, then dated Currencies conversion to base/display, following the completeness evaluation order: unknown quantity before first observation stays unknown, known zero quantity contributes exactly zero without a quote or FX, and positive quantity requires valid price and complete conversion. Verify missing or unsupported inputs mark only dependent positions/accounts/capital incomplete without zero substitution.
- [ ] 4.2 Exercise A21 with network disabled and no usable quote for a positive holding: other features remain usable, capital is marked incomplete, and no synthetic zero price appears; verify an unrelated complete account remains usable.
- [ ] 4.3 Verify price, rate, and quantity changes update Holding/Accounts capital views only and never create Statement income/expense rows or count as investment income.
- [ ] 4.4 Verify historical valuations use dated quantity, applicable price facts, and date-D conversions, and mark partial history incomplete rather than backfilling current prices.
- [ ] 4.5 Verify known zero positions and closed positions keep capital complete without prices, while a 0.5-unit day-1 position, a dated zero day-5 observation with no usable quote, and a reopened 2-unit day-8 position preserve day 1, yield exact zero on day 5, and mark day 8 incomplete; verify reopen scenarios never fabricate a price or FX rate.
- [ ] 4.6 Supply local per-equity position-value inputs for Market Data's weighting mode: aggregate verified positions of the same eligible equity across accounts at the selected valuation date using complete dated conversion, and verify incomplete/stale/unconvertible positions are excluded or marked incomplete rather than zero while complete equities remain available.
- [ ] 4.7 Verify the weighting input remains local, sends no quantities, account IDs, or values to providers, and leaves classification, eligibility, turnover, weighting arithmetic, and top-four map selection to Market Data and Dashboard.

## 5. Cross-capability and review

- [ ] 5.1 Integrate Holdings position values and completeness flags with Accounts valuation and net worth, plus local per-equity weighting inputs with Market Data and Dashboard, using synthetic fixtures; verify Accounts aggregates once without recalculating units/prices and no provider receives private holdings.
- [ ] 5.2 Test profile-switch cancellation for quote requests and position saves; verify late responses cannot mutate another profile or override current settings.
- [ ] 5.3 Update traceability, roadmap, memory, and project documentation with actual implementation and test evidence when work begins; do not mark planned scenarios as executed.
- [ ] 5.4 Run strict OpenSpec validation for this change and rerun global validation after edits.
- [ ] 5.5 Stop for human review before implementation, staging, committing, pushing, or archiving.
