# Proposal: add-market-data

## Why

CheapApp needs optional market context such as official currency rates, the central bank key rate, precious metals, MOEX prices and IMOEX, and crypto quotes without making budgeting depend on network access or exposing private financial data. Provider rights, coverage, endpoints, and availability are uncertain, and crypto/bond conventions remain unresolved. Market Data therefore supplies optional, disable-able, directly client-initiated fetching and an honest local cache while keeping manual fallback and offline use first-class.

## What Changes

- Add optional client-initiated provider access with no required server or shared developer secret; disabling network or providers leaves the entire budget usable.
- Evaluate Bank of Russia (official currency rates, key rate, precious metals), MOEX ISS (market prices and IMOEX), and CoinPaprika (crypto) as candidates while preserving OQ-009 provider rights/coverage, OQ-010 crypto roster/identity, and OQ-011 bond conventions as open decisions.
- Store locally cached quotes/rates/metrics with provider identity, instrument or metric ID, quote currency, nominal units and direction, exact values, effective date/time, retrieval time, provider delay, and freshness metadata.
- Validate and normalize payloads; reject malformed or incomplete data; retain valid cached facts when refreshes fail; mark stale or partial feeds and never fabricate zero or placeholder values.
- Respect rate limits, timeouts, concurrency, retries/backoff, and cancellation; treat provider data as untrusted input.
- Enforce minimal disclosure and privacy: broad public requests preferred; never transmit account quantities, balances, statement rows, plans, filenames, credentials, or AI conversations; explain observable network metadata/symbols.
- Isolate requests and late responses by profile session, cancel on switch/logout/close, and keep manual fallback/incomplete handling available to Holdings, Currencies, and Dashboard.
- Classify verified equities into nine sector families plus Other using versioned mappings from reviewed provider data; supply return, turnover, provenance, and eligibility for Dashboard maps without assuming index coverage or new provider rights.
- Supply turnover weighting facts while Holdings supplies local position-value inputs; exclude entries missing a required weight rather than substituting zero, and keep all holding quantities local.
- Reconcile the R5.1 equity-map, sector-filter, independent-toggle, and weighting requirements with Dashboard while preserving optional network and privacy boundaries.
- Do not make live provider calls or implement network adapters/tests during this Phase 5 documentation update.

## Capabilities

### New Capabilities

- `market-data`: Optional provider access and policy boundaries, quote/rate/metric caching and provenance, payload validation and normalization, verified equity sector classification and weighting inputs, freshness/stale/partial handling, provider limits and cancellation, privacy/minimal disclosure, profile isolation, and unavailable-feed behavior.

## Non-Goals

- No mandatory online service, shared developer secret, central API proxy, or guaranteed real-time/global coverage.
- No trading, order execution, portfolio optimization, investment advice, or synthetic price generation.
- No inference of crypto token identity/network or bond valuation conventions before the corresponding open decisions are resolved.
- No direct network implementation in Holdings, Currencies, or Dashboard; they consume Market Data's contract.
- No live provider requests during documentation, automated tests, or B0.

## Dependencies

- Master section 7.11, acceptance examples A18 and A21, R5.1 equity-sector reference, and open decisions OQ-009, OQ-010, and OQ-011.
- `add-currencies` owns fiat rate semantics, normalization/conversion formula, precision, and pending/incomplete handling for currency conversion.
- `add-holdings` owns instrument identity, quantities, position valuation, manual price facts, and local per-equity position-value inputs; consumes Market Data quotes and provenance.
- `add-dashboard` displays market metrics, top-four equity and expanded sector maps, independent map toggles, selected weighting, source/freshness labels, offline states, and keyboard alternatives.
- `add-profile-storage` and `add-profiles` support local cache/preferences persistence and session isolation/cancellation.
- `add-personalization` owns theme presentation and Settings preferences; `add-support` has no provider-fetching role.
- Open decision OQ-004 calendar/time-zone policy for effective dates versus timestamp handling; OQ-009/OQ-010/OQ-011 prerequisites and reviewed rights for any sector classification or turnover source.

## Impact

Future M1d implementation adds provider adapters, local cache records, refresh commands/policy, payload validators, verified equity-sector and weighting inputs, stale/partial flags, cancellation/session checks, manual fallback handoff, and synthetic provider fixtures. Sector classification and turnover/position-weight support must not expand provider access or copy prototype data. This change updates OpenSpec and project documentation only. Planned tests use local fixtures and simulated outages/failures, never live provider requests.
