# Spec Delta: holdings

## Purpose

Define dated brokerage and crypto positions for CheapApp, including stable instrument identity, supported and custom assets, manual and provider price facts, unit normalization, fractional quantities, incomplete/stale valuation handling, bond guardrails, and separation of revaluation from income.

## ADDED Requirements

### Requirement: Position records and account boundary

Holdings SHALL record positions linked to brokerage or crypto accounts with stable instrument identity, owning account ID, quote currency, and dated quantity observations. Holdings MUST NOT accept a manually entered portfolio total and MUST NOT maintain a trade ledger, cost basis, tax engine, or realized-return accounting. Negative quantities are rejected; zero closes a position.

#### Scenario: Fractional and zero quantities are valid positions

- **WHEN** a user records a 0.5-unit quantity in a brokerage account and later records zero for that position
- **THEN** Holdings stores both dated exact-decimal observations, supports valuation for the fractional position, and treats zero quantity as a closed or zero holding

#### Scenario: Negative quantity is rejected

- **WHEN** a user attempts to save a negative position quantity
- **THEN** Holdings rejects the request and leaves the existing quantity unchanged

### Requirement: Supported assets and custom fallback

Holdings SHALL support MOEX shares, federal government bonds, funds, supported crypto tokens, and custom assets. Asset lookup SHALL resolve stable provider or custom identities, network where relevant, and unit conventions. Custom assets MUST work with manual prices without a provider; unknown instruments MUST NOT receive guessed provider IDs or prices.

#### Scenario: Custom asset works with manual price

- **WHEN** a user creates a custom asset without any provider mapping and enters a manual price
- **THEN** Holdings stores it under a stable custom identity and can value a position in that asset offline

#### Scenario: Unknown instrument is not guessed

- **WHEN** asset lookup cannot resolve a name or symbol to a verified provider identity
- **THEN** Holdings keeps the instrument unresolved or allows custom creation and assigns no guessed provider ID or price

### Requirement: Dated quantity observations and on-or-before lookup

Quantity observations SHALL use full calendar dates with at most one effective net quantity per account, instrument, and date; saving the same date SHALL replace the prior quantity. Valuation on date D MUST use the latest quantity observation on or before D, MUST treat quantity before the first observation as unknown rather than zero, and MUST NOT apply later quantities retroactively.

#### Scenario: Historical valuation uses the effective dated quantity

- **WHEN** a position has 10 units on day 1 and 20 units on day 5, and Capital is viewed on day 4 and day 5
- **THEN** day 4 uses 10 units and day 5 uses 20 units without changing day 4 when the day-5 observation is later saved

#### Scenario: Same-day quantity save replaces the prior value

- **WHEN** a user saves 12 units for an account, instrument, and date that already has 10 units
- **THEN** one effective observation of 12 units exists for that day and affected derived values recompute through the next actual observation

#### Scenario: Quantity before first observation is unknown

- **WHEN** valuation is requested for a date before a position's first quantity observation
- **THEN** that position is marked unknown or incomplete rather than valued at zero units

### Requirement: Unit normalization and fractional quantities

Before multiplying, Holdings SHALL normalize quantities and quoted prices to compatible per-unit conventions, distinguishing individual shares from lots using explicit lot size and percent-of-face bond prices from cash prices. Fractional quantities MUST use exact decimals, and normalization MUST NOT guess units from names or symbols.

#### Scenario: Lots normalize to individual shares before valuation

- **WHEN** a user holds 2 lots of 10 shares each and the applicable price is 100 per individual share
- **THEN** normalized valuation uses 20 shares times 100 and yields 2,000 in quote currency, not 200

#### Scenario: Fractional quantity multiplies exact unit price

- **WHEN** a position holds 0.5 shares and the applicable normalized price is 1,200 per share
- **THEN** valuation uses exact decimal arithmetic and yields 600 in quote currency before currency conversion

#### Scenario: Unrecognized unit convention is not guessed

- **WHEN** a quantity or price lacks an explicit compatible unit convention
- **THEN** Holdings rejects or marks the valuation unsupported instead of assuming shares, lots, or face-value units

### Requirement: Bond convention guardrail

Federal government bond calculations SHALL remain unsupported and visibly marked until nominal value, accrued interest, percent-of-face pricing, and rounding are specified under OQ-011. A bond position MAY retain identity and quantity but MUST NOT receive a fabricated valuation from a percent-of-face quote treated as cash.

#### Scenario: Bond stays unsupported without convention

- **WHEN** a user records a federal government bond position before OQ-011 is resolved
- **THEN** Holdings keeps its identity and quantity but marks its valuation unsupported and incomplete without inventing nominal or accrued-interest values

### Requirement: Price facts, manual overrides, and dated provenance

Each price fact SHALL include instrument ID, quote currency, unit convention, exact price, source, effective or quote date, and freshness metadata. Manual prices MUST retain their effective date, be visibly identified as manual, and override provider values for the applicable date. A price dated after the valuation date MUST NOT be used.

#### Scenario: Manual price overrides provider quote for valuation date

- **WHEN** a manual price with effective date D exists and a provider quote also exists for D
- **THEN** valuation on D uses the manual price and displays its manual source and effective date

#### Scenario: Future-dated price is not applied early

- **WHEN** the only available price has an effective or quote date after valuation date D
- **THEN** Holdings does not use that price for D and marks the position incomplete if no usable dated price exists

### Requirement: Optional provider boundary and privacy

Provider quote retrieval SHALL be optional and client-initiated through Market data's narrow contract. Holdings MUST NOT transmit account quantities, balances, statement rows, filenames, or credentials to quote providers, and disabling network or providers MUST leave manual prices, custom assets, and other budgeting features usable.

#### Scenario: Offline manual pricing remains available

- **WHEN** network access and quote providers are disabled
- **THEN** Holdings can still value positions from manual price facts and other budgeting features remain usable

#### Scenario: Provider quote request excludes private holdings

- **WHEN** Holdings requests a provider quote through Market data
- **THEN** the request carries only required instrument/market lookup fields and no account quantity, balance, statement row, filename, or credential

### Requirement: Valuation completeness evaluation order

Valuation completeness SHALL evaluate in order: an unknown quantity before its first observation stays unknown; a known zero quantity contributes exactly zero without requiring a quote or FX rate, and a closed position alone MUST NOT make capital incomplete; a positive quantity requires a valid dated price and complete currency conversion. Missing, stale, unusable, or unsupported inputs for a positive quantity MUST mark dependent valuations incomplete.

#### Scenario: Known zero quantity contributes zero without price or FX

- **WHEN** a position's latest dated quantity on the valuation date is zero and no usable quote, cached price, or FX rate exists
- **THEN** that position contributes exactly zero, remains visibly closed or zero, and does not mark affected capital incomplete

#### Scenario: Reopening from zero requires valid inputs and preserves history

- **WHEN** a position values 0.5 units at 1,200 per unit on day 1, records quantity zero on day 5 with no usable quote or FX, and reopens at 2 units on day 8 with no usable quote
- **THEN** day 1 keeps its earlier valuation, day 5 contributes exactly zero without a price or conversion, and day 8 is marked incomplete without synthetic zero substitution

#### Scenario: A21 no usable quote marks positive holding capital incomplete

- **WHEN** the network is disabled and a positive holding has no usable manual, cached, or provider price
- **THEN** other features remain usable, the position and affected capital are marked incomplete, and no synthetic zero price is shown

#### Scenario: Stale price is not presented as current

- **WHEN** the latest available price fact for a positive position is older than the documented freshness policy
- **THEN** Holdings displays a stale warning, omits any claim that it is current, and marks the affected valuation incomplete without substituting zero

### Requirement: Incomplete valuation isolation

An incomplete or unsupported valuation MUST remain visible without a synthetic zero price, zero conversion, or zero quantity; it MUST NOT make unrelated accounts, positions, or other budgeting features unusable.

#### Scenario: Incomplete position leaves unrelated accounts usable

- **WHEN** one positive position lacks a usable price, dated conversion, or supported convention while another account has complete dated inputs
- **THEN** the complete account remains usable and displays its value, while only dependent account and capital totals are marked incomplete

### Requirement: Equity position-value weighting input

Holdings SHALL supply the active profile's local per-equity position values for eligible equity holdings, aggregating verified positions by instrument and converting complete values through Currencies at the valuation date. Incomplete or stale positions MUST be excluded from that weighting input or marked incomplete, never represented as zero. This input MUST remain local and MUST NOT transmit quantities to providers.

#### Scenario: Eligible holdings aggregate locally by equity instrument

- **WHEN** the active profile holds the same verified equity in two eligible accounts and both positions have complete dated valuations
- **THEN** Holdings supplies one aggregated per-equity position-value input for the selected valuation date with complete status, without sending quantities, accounts, or values to any provider

#### Scenario: Incomplete equity position is not a zero weight

- **WHEN** one eligible equity position lacks a usable dated price or conversion while another equity position is complete
- **THEN** the incomplete position is excluded from the weighting input or marked incomplete instead of becoming zero, and the complete equity's value remains available

### Requirement: Exact valuation and exclusion from income

Position valuation on date D SHALL multiply normalized effective quantity by normalized per-unit price in quote currency, then convert to the required reporting currency through Currencies using date-D conversion facts, following the completeness evaluation order. Authoritative calculations MUST use exact decimal arithmetic; revaluation from price, rate, or quantity changes MUST NOT create Statement income or expense.

#### Scenario: Revaluation updates capital without income

- **WHEN** a holding's price or its quote currency rate changes between two valuation dates with quantity unchanged
- **THEN** the position and related capital values change on the later date while Statement income and expense remain unchanged

#### Scenario: Missing conversion leaves valuation incomplete

- **WHEN** quantity and price are known but no usable dated conversion exists from quote currency to required reporting currency
- **THEN** Holdings returns an incomplete valuation rather than a converted zero or invented conversion value
