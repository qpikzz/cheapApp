# Design: add-holdings

## Context

Holdings converts dated asset quantities and dated prices into position values, capital history, and valuation-change observations. It does not record trades or calculate investment income. It supports custom assets and manual prices so the feature works offline and for instruments a provider cannot resolve. Market data is optional and provider-agnostic; Currencies owns conversions; Accounts owns account totals, net worth, and charts.

## Goals / Non-Goals

**Goals:**

- Store positions by brokerage/crypto account with stable instrument identity and dated quantity observations.
- Support MOEX shares, federal bonds with a guardrail, funds, crypto tokens, and custom assets.
- Normalize lots and unit conventions before valuation, with exact decimal quantities including fractional holdings.
- Store manual prices with dates and override semantics; consume provider quotes through Market data without transmitting holdings.
- Use historical quantities and dated prices accurately and mark missing, stale, or unsupported valuations incomplete.
- Keep valuation changes separate from statement income and expense.

**Non-Goals:**

- No manual portfolio total, trade ledger, cost basis, tax, realized return, dividend accounting, or short positions.
- No protocol-level network fetching, scraping, shared API key, or provider credential handling in Holdings.
- No synthetic zero prices, future-price leakage, guessed provider IDs, or bond valuation before OQ-011 is resolved.
- No account net-worth or chart calculation ownership; those remain in Accounts.

## Decisions

- **Position and account boundary**: A position links an owning accounting `account_id` (which must be type brokerage or crypto) to an internal stable `instrument_id`, quote currency, and dated quantity observations. Holdings owns instrument/quantity/price facts and position valuation; Accounts owns account type, native currency, net worth, shares, and presentation. Accounts asks Holdings for dated values and completeness flags.
- **Instrument identity**: Each instrument has a stable internal ID, display name, category (`moex_share`, `federal_bond`, `fund`, `crypto_token`, or `custom`), quote currency, unit convention, and optional verified provider mappings (provider name plus provider ID and network where relevant). Provider lookup is optional. When no verified mapping exists, the instrument remains unresolved or custom; Holdings never infers identity or network from a ticker or label and never assumes GRAM equals TON. Exact crypto roster/identities remain OQ-010; custom assets must always work.
- **Custom assets and manual fallback**: A user can create a custom instrument with display name, quote currency, unit convention, and manual prices. A known instrument can also use manual prices when provider lookup/fetching is unavailable. Custom assets require no provider mapping and no network.
- **Quantity observations (engineering default)**: A net quantity observation has account ID, instrument ID, full calendar date, entered exact-decimal quantity with unit (`units` or `lots`), a snapshot lot size when units are lots, and a canonical exact-decimal quantity in indivisible units (shares, fund units, tokens, or bond units). Net quantity must be nonnegative; zero represents a closed or zero holding. At most one effective quantity per account/instrument/date exists; a same-day save replaces the prior quantity. Historical quantity on date D is the latest observation with date <= D; before the first observation it is unknown, not zero. No synthetic quantity dates are created. Corrections recompute derived values from the changed date through the next actual quantity observation for that position.
- **Fractional quantities**: Exact decimal quantities are supported, including values below one unit. Authoritative calculations never use binary floating-point. Display precision may trim trailing zeros but must not silently round stored quantities.
- **Quantity normalization and lots**: The canonical quantity is computed at observation save from entered quantity and the snapshot lot size: `units = lots * lot_size`, or `units = units` for direct units. Price facts normalize to a stated unit convention. Valuation multiplies canonical quantity by a normalized per-unit price only after converting any lot-based or other explicit quote convention. For example, 2 lots with lot size 10 shares and a price of 100 per share yields 20 * 100 = 2,000 quote currency, not 2 * 100. A fractional 0.5 share at 1,200 per share yields 600. Lot-size changes affect only new observations, not historical quantities.
- **Bond guardrail (OQ-011)**: Federal bonds may be identified and tracked as positions, but valuation remains unsupported and visibly flagged until the convention for nominal value, accrued interest, percent-of-face quotation, and rounding is specified and reviewed. A percent-of-face price must never be multiplied as if it were a cash price. No bond value is fabricated in the meantime.
- **Price facts and source priority (engineering default)**: A price fact records instrument ID, quote currency, unit convention, exact price, source (`manual` or a provider identifier), effective/quote date, retrieval time when available, and freshness metadata. A manual price is dated and visible as manual; for valuation on date D, the latest applicable manual price on or before D overrides provider quotes for that instrument/date, because it is a user correction. Otherwise the latest valid provider quote on or before D from Market data's cache may be used. A price with a date after D is never used for D.
- **Freshness and staleness**: Provider quotes carry provider, effective/retrieval timestamps, delay, and freshness from Market data. Manual prices carry their effective date/source and age. Holdings displays the source and date for every valuation and marks a price stale when it exceeds the documented freshness policy. Stale price facts may be shown only with a visible stale warning and make affected capital incomplete; they must not be presented as current or replaced by zero. If no usable price exists, the position is unavailable/incomplete.
- **Optional provider boundary**: Holdings requests quotes for a stable instrument ID/date from Market data through a narrow contract. It does not perform network calls itself. Market data fetches optional, client-initiated, broad requests and must never receive account quantities, balances, statement rows, filenames, or credentials. Holdings sends instrument identifiers needed to resolve symbols but never position/account information. Disabling network/providers leaves custom assets, manual prices, and other budgeting features usable; cached valid quotes may be used with freshness labels.
- **Valuation formula and ownership**: For position P on valuation date D in quote currency Q:
  - `units(P,D)` = latest canonical quantity on or before D (unknown before first).
  - `pricePerUnit(P,D)` = normalized per-unit quote in Q from the applicable price fact (unsupported/missing if none).
  - `quoteValue(P,D) = units(P,D) * pricePerUnit(P,D)` using exact checked decimal arithmetic.
  - `baseValue(P,D)` = Currencies convert `quoteValue` from Q to the required reporting/base/display currency using date-D conversion facts. A conversion fact must be complete; otherwise the value is incomplete.
  Holdings exposes position values and completeness; Accounts aggregates them into account/holding totals. Holdings does not add value into Statement or compute net worth itself.
- **Revaluation is not income**: Price changes, exchange-rate changes, and quantity observation updates change valuation/capital views only. They never create Statement income or expense rows and are never counted as investment income. If a user records an actual cash purchase or sale fee, that must be an explicit Statement row, not an automatic posting.
- **Historical views**: Valuations on historical date D use quantity at D, price facts applicable at D, and conversion at D. Later quantity or price updates must not retroactively alter a historical value except through a user-corrected dated quantity/price fact, which triggers recomputation of affected derived projections. Historical provider coverage may be partial and is marked incomplete, not filled with current data.
- **Zero holdings**: Quantity zero yields position value zero without requiring a price (zero units has no exposure); the position remains visible as closed/zero if desired for history. If quantity is unknown before its first observation, it is not treated as zero.

## Ownership Boundaries

- `holdings` owns instrument registry, custom asset identity, position quantity observations and normalization, manual price facts and override semantics, unit/bond guardrails, position-level dated valuation, and stale/unsupported/missing flags.
- `accounts` owns brokerage/crypto account records, account native currency, account totals, net worth, shares, charts, and aggregation of Holdings position values.
- `currencies` owns conversion formula, dated rates, precision/rounding, and unavailable-rate handling.
- `market-data` (future) owns optional provider transports, legal/coverage review, broad-request rules, caching, rate limits, timeouts, backoff, and provider freshness/provenance facts. It never receives holdings or account state.
- `statement` owns recorded income/expense rows; valuation changes never write to it.
- `dashboard` (future) consumes capital and completeness/attention values; it does not duplicate valuation math.
- `profile-storage` and `profiles` own encrypted persistence and profile isolation.

## Data Flow

```text
User enters asset identity, account, date, quantity, unit/lot size
  -> validate account type and nonnegative exact quantity
  -> persist dated quantity observation (replace same day)
  -> derive canonical units and recompute affected history projections
        |
Valuation request for account/date D
        +--> Holdings: effective canonical quantity <= D
        +--> Holdings: manual price <= D (priority) or Market-data cached provider quote <= D
        |       (verify unit normalization, source, date, freshness)
        +--> Currencies: convert quote amount to base/display at D
        |
        v
 position value + incomplete/stale/unsupported flags
        |
        +--> Accounts: account valuation, net worth, shares/charts
        +--> future Dashboard/Planning consumers of capital
```

Manual price and provider quote facts are inputs; cached values and historical valuation projections are rebuildable derived data invalidated after quantity, price, rate, display-currency, or source-policy changes.

## Error Paths and Edge Cases

- Missing or unknown instrument: allow lookup/manual fallback; never guess a provider ID or price. Unknown identity without price stays unvalued/incomplete.
- Negative quantity: reject; show validation error. Fractional quantity: accept exact decimal and normalize correctly. Zero quantity: value zero without price.
- Before first quantity observation: unknown, not zero; account/capital totals incomplete for that position.
- Price with quote date after D: ignore for D; never silently use future data.
- Provider outage, timeout, invalid payload, or disabled network: retain valid cached facts with freshness, allow manual price, and mark incomplete if no usable price. Other features stay usable.
- Stale price beyond documented policy: visibly flag; do not call it current; incomplete capital.
- Unsupported bond calculation: retain identity/quantity but mark unsupported/incomplete; do not apply percent-of-face or accrued-interest assumptions.
- Missing currency conversion: complete quantity/price but missing conversion still makes base/display valuation incomplete; no synthetic rate.
- Same-day quantity correction/backdating: one effective daily net quantity; recompute through next actual quantity only.
- Provider response lacks required unit/freshness/identity fields: reject that quote, do not guess units; keep previous valid cache if allowed and flag.
- Profile switch with in-flight quote request or save: cancel/isolate; late quote responses must not write into the new profile or bypass current source settings.

## Open Decisions

- **OQ-010 Crypto asset roster and identities**: Primary candidate list is BTC, ETH, GRAM, USDT, BNB, SOL, XRP, TRX, DOGE; earlier USDC/TON mentions remain a visible discrepancy. Holdings requires verified identity, network, and provider ID before enabling a token; custom assets always work.
- **OQ-011 Bond valuation conventions**: Nominal value, accrued interest, percent-of-face quotation, and rounding must be specified before bond valuation is enabled. Holdings keeps bonds unsupported until then.
- **OQ-009 Quote-provider legal terms and coverage**: Affects live provider availability through Market data and hence provider price facts; manual prices/custom assets remain independent.
- **OQ-004 Profile calendar and time-zone policy**: Quantity/price dates are calendar dates; display/close boundary behavior remains owned by the profile calendar policy.

## Risks / Trade-offs

- Manual prices can be stale; showing age/source and marking incompleteness protects trust but requires more visible status indicators.
- Unit conventions and lot sizes vary by provider/instrument; normalization and guardrails add implementation complexity but prevent wrong valuations.
- Provider coverage/history may be partial; offline-capable manual/custom paths are essential rather than optional extras.
- Marking incomplete totals is less polished than showing an estimate, but fabricated zeros or stale values presented as current are unacceptable.
- OQ-010/OQ-011 can limit which assets are enabled later; the design keeps identity and guardrails explicit rather than guessing.
