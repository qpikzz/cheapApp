# Design: add-market-data

## Context

Market Data supplies optional public market information to Holdings, Currencies, and Dashboard, including verified equity sector classification and turnover facts for R5.1 maps. It is not a financial ledger and has no authority over account values, position quantities, conversions, or recommendations. Providers are external, potentially rate-limited, legally constrained, and can fail or return partial data. The capability therefore focuses on safe optional retrieval, exact provenance, verified classification and eligibility, honest freshness/error states, local caching, privacy, and clean cancellation boundaries. B0 has no Market Data code or live calls.

## Goals / Non-Goals

**Goals:**

- Keep provider fetching optional, disable-able, directly client-initiated, and free of mandatory server/shared secrets.
- Record complete source, unit, nominal, direction, effective and retrieval time, delay, and freshness facts.
- Validate payloads, retain valid cache on failures, warn on stale/partial data, and never fabricate values.
- Classify eligible equities into the nine R5.1 sector families or Other using verified provider data and versioned mappings, and expose turnover and eligibility inputs without assuming index coverage or new rights.
- Respect rate limits, timeouts, backoff, cancellation, and untrusted content.
- Minimize disclosure and isolate requests/responses by profile session.
- Leave manual fallback and all budgeting usable when providers are disabled or unavailable.

**Non-Goals:**

- No live network requirement, no bundled developer key, no shared API proxy, and no guaranteed real-time coverage.
- No trading, order placement, price prediction, or investment advice.
- No guessed crypto identity/network, bond valuation convention, or provider rights assumptions.
- No conversion/precision policy duplication; Currencies owns currency conversion and rounding.
- No live provider requests in documentation, tests, or B0.

## Decisions

- **Optional provider boundary**: Fetching is disabled unless the user enables a provider/refresh path. There is no mandatory CheapApp server, shared developer API key, or background web service. All budgeting, manual rates/prices, and cached valid facts work with network/providers disabled. Provider adapters run client-side and expose narrow typed commands; Holdings, Currencies, and Dashboard never perform network calls themselves.
- **Candidate providers and unresolved rights (OQ-009)**: Candidates are Bank of Russia for official currency rates, key rate, and precious metals; MOEX ISS for market prices and IMOEX; and CoinPaprika for crypto. These are candidates only. Commercial display/redistribution rights, derived-data terms, supported symbols, quote semantics, global access, availability, rate limits, and endpoint stability remain OQ-009 and must be reviewed before public release. No provider is enabled merely because an endpoint exists.
- **Crypto and bond boundaries (OQ-010, OQ-011)**: Primary crypto candidates remain BTC, ETH, GRAM, USDT, BNB, SOL, XRP, TRX, and DOGE, while earlier USDC/TON mentions remain a visible discrepancy. GRAM must never be assumed equal to TON. Token identity, network, and provider mapping must be verified before enabling an asset; exact roster remains OQ-010. Federal bond valuation conventions remain OQ-011; Market Data must not supply synthesized nominal/accrued-interest/percent-of-face valuations, and custom assets keep working through manual facts.
- **Fact record and provenance**: An accepted cache fact stores provider/source identity, instrument or metric ID (or broad symbol key), quote currency/unit, published nominal units and direction, exact decimal or provider-precision value, effective/quote date or time, retrieval timestamp with offset, provider delay if supplied, and freshness metadata. For example, a Bank of Russia currency fact published for `100 units = R RUB` retains nominal `100`, direction/meaning, and original effective date, while valuation normalization to per-unit semantics remains with Currencies/its documented contract. Effective dates remain unambiguous calendar dates/times; retrieval timestamps are instants with offsets. They are never conflated.
- **Equity sector families (R5.1)**: Eligible equities are classified into financials, oil and gas, IT and telecom, metals and mining, electric utilities, consumer, chemicals and petrochemicals, real estate and construction, transport, or Other for unmapped or unverified instruments. A classification record carries the provider source and versioned mapping. The R5.1 sector reference guides mapping only: index membership is never assumed to cover the whole exchange, unverified issuers are not guessed into a family, and adding a classification or turnover source requires reviewed provider rights under OQ-009.
- **Equity turnover and weighting eligibility**: Market Data supplies each eligible equity's verified return, turnover, provenance, period, and freshness. Missing or stale turnover required for turnover weighting is unavailable and excludes that entry from the ranking instead of becoming zero. Holdings locally supplies per-equity position-value amounts; Market Data never receives quantities, accounts, or position values, and no prototype provider access or data redistribution is assumed.
- **Freshness policy**: A documented freshness policy marks facts stale once age exceeds the threshold; thresholds may vary by metric class/provider but are engineering defaults, not provider promises. Consumers receive `current`, `stale`, `partial`, or `unavailable/incomplete` labels plus source/effective/retrieval/delay metadata. Stale data may be shown with warning and age, never as current; missing data is unavailable, never zero.
- **Validation and unit rules**: Responses are treated as untrusted data and validated against provider-specific schemas: types, lengths, allowed symbols, numeric format/precision, positive value where required, date validity, currency/unit presence, nominal presence/direction, and freshness fields. Malformed, non-finite, zero/negative where invalid, undated, unknown-unit, or incomplete payloads are rejected or quarantined rather than normalized by guesswork. Provider text/HTML/scripts/formulas are inert data only; no code execution, embedded URL loading, or formula interpretation. Precision/source values are preserved; conversions never use binary floating point.
- **Cache and refresh safety**: Valid facts are cached locally with provenance so offline consumers can use them. A failed, timed-out, cancelled, malicious, or schema-invalid refresh never replaces valid cached facts. A partial response may update only validated items that arrived; those are marked partial, and missing items remain unavailable or keep prior valid cache with explicit labels. No synthetic zero, current timestamp claim, or placeholder price is created. Cache entries are rebuildable data and invalidated by provider/settings changes.
- **Provider limits and cancellation**: Market Data enforces per-provider rate limits, bounded concurrent requests, bounded timeouts, explicit user cancellation, and conservative retry/backoff for transient errors (honoring `Retry-After`/provider policy where available). It does not retry tight loops or ignore limits to appear current. Cancelled/timed-out requests stop updating state; late responses are discarded.
- **Privacy and minimal disclosure**: Requests prefer broad public market requests where feasible to reduce disclosure. Market Data never sends account quantities, balances, cash observations, Statement rows, plans, filenames, credentials, AI conversations, or other private profile fields to providers. It must explain that providers can still observe network metadata (for example IP address, timing) and requested symbols. No shared developer secret is shipped, credentials are never logged, and provider request content is limited to public endpoint parameters, symbols/metrics, dates, and locale/provider settings required for the request. Holdings instrument IDs used for mapping must be normalized to public symbols, not account/position data.
- **Profile isolation and session generations (A18)**: Requests, cache writes, provider preferences, and derived updates are bound to an active profile session generation. On profile switch, logout, or close, in-flight requests are cancelled or isolated and any late response is rejected so it cannot write cache/preferences or appear in the new profile. Public cache reuse across profiles, if implemented, must still enforce session/provider-settings boundaries and never reveal previous-profile preferences or private conversation/state.
- **Unavailable feeds and consumers (A21)**: If network is disabled, a provider is unavailable, or no usable quote/cache exists, Market Data reports unavailable/incomplete for affected metrics. It does not block personal budgeting or fabricate values. Holdings/Currencies/Dashboard mark only dependent valuations/metrics incomplete and keep unrelated accounts/features usable; manual price/rate fallback remains available.
- **Manual fallback boundary**: Manual prices owned by Holdings and manual rates owned by Currencies remain independent of provider availability, cache age, and enablement. Market Data may expose provider facts as optional inputs but never overrides explicit manual facts or forces manual fallback to be replaced by stale provider values.

## Ownership Boundaries

- `market-data` owns optional provider adapters/transport policy, candidate enablement after review, local cache envelope/provenance, payload validation, unit/nominal/direction retention, equity sector families and versioned mappings, turnover/return eligibility facts, freshness/stale/partial flags, rate limits/timeouts/backoff/cancellation, privacy filters, and session isolation of requests/cache writes.
- `currencies` owns fiat currency conversion formula, official/manual/cached rate selection semantics, normalization for conversion, precision, and pending/incomplete conversion state.
- `holdings` owns instrument identity, positions, quantities, manual price facts, override precedence, position valuation completeness, and local per-equity position-value inputs for selected weighting.
- `dashboard` owns market metric presentation, top-four equity selection from owner weights, expanded sector grouping/filtering, independent map toggles, source/freshness labels, offline states, and accessible alternatives; it consumes Market Data and Holdings inputs without direct network calls or formula duplication.
- `accounts`, `statement`, `planning`, and `budget-summary` do not call providers; they remain usable offline and consume conversions/valuations from owning capabilities.
- `profiles` and `profile-storage` own session isolation/cancellation and safe local persistence of cache/preferences.
- `personalization` themes style presentation only; `support` has no provider-fetching role.

## Data Flow

```text
User enables provider / requests refresh (optional)
  -> check provider policy/rights (OQ-009) and profile session generation
  -> prepare minimal public request (symbols/metrics/dates, no private data)
  -> enforce rate limits, timeout, cancellation, backoff
  -> provider response (untrusted)
       -> schema/unit/nominal/date validation
       -> accepted facts + effective/retrieval/delay/freshness provenance
       -> atomic cache update ONLY if session still active and payload valid
       -> failures/partials keep prior cache and flag stale/partial/unavailable

Online/offline consumers
  -> Market Data cache facts with source/freshness status
  -> Holdings: quotes + manual override precedence -> position valuation
  -> Currencies: official/cached rate handling -> conversions
  -> Market Data: verified equity sector family, return, turnover, eligibility
  -> Holdings: local per-equity position-value inputs (never sent to providers)
  -> Dashboard: key rate, currencies, IMOEX, metals, top-four equity map,
     expanded sector map, and crypto map with labels, toggles, and weighting
  -> manual prices/rates remain available without Market Data
```

Cache writes are atomic valid-fact replacements. Failed refreshes, partial responses, or late responses from old sessions never overwrite newer valid facts. Derived valuations/dashboard projections are rebuildable and invalidated after cache/provider changes.

## Error Paths and Edge Cases

- Network/providers disabled: no requests; manual/cached paths and budgeting remain usable; consumers show unavailable/cached-age labels; no synthetic zero (A21).
- Provider rights/coverage unresolved or symbol unsupported: provider/instrument remains disabled; no guessed mapping or request; manual/custom assets still work.
- Crypto identity/network unverified or bond convention unresolved: do not enable quote/heatmap valuation or infer GRAM=TON; show unsupported/unavailable where applicable.
- Unmapped or unverified equity classification: place the eligible equity in Other and guess no family; absence from a market index does not remove a verified exchange listing or imply exchange-wide coverage.
- Missing turnover or local position value: mark that weighting input unavailable and exclude the entry from the selected ranking rather than treating the weight as zero; never query a provider for private quantities.
- Malformed/incomplete/malicious payload: reject/ignore response or invalid items, preserve existing valid cache, warn; never execute content or fill missing with zero.
- Partial feed: validated items updated and marked partial; missing items remain unavailable or prior valid cache with explicit freshness labels.
- Failed/timeout/cancelled refresh: keep prior valid cache; show error/stale state; no partial state corruption.
- Rate limit/backoff: postpone/retry within policy; UI remains usable; no retry storm or ignored limits.
- Stale cache beyond freshness policy: display warning/age; never label current; consumers may mark dependent values stale/incomplete per their contract.
- Future effective date: ineligible for earlier requested date; retained as dated fact with provenance; no early use.
- Profile switch/logout/close while request pending: cancel/isolate; late response rejected; no destination-profile mutation or private data appearance (A18).
- Provider supplies symbol/name text: treated as inert display data; no code/URL execution; unknown symbols rejected rather than guessed.
- No live network in tests/docs: all verification uses fixtures/simulated failures; actual provider behavior remains unverified until implementation review.

## Open Decisions

- **OQ-009 Provider legal terms and coverage**: Redistribution/derived-data rights, supported symbols, quote semantics, global access, availability, rate limits, and endpoint stability must be reviewed before enabling any live provider for public release.
- **OQ-010 Crypto roster and identities**: Exact release roster and verified token/network/provider IDs remain open; GRAM versus TON discrepancy stays visible; GRAM is not assumed to equal TON.
- **OQ-011 Bond valuation conventions**: Nominal value, accrued interest, percent-of-face quotation, and rounding must be specified before bonds can be valued; Market Data must not synthesize bond prices/valuations.
- **OQ-004 Profile calendar/time-zone policy**: Effective dates and retrieval instants are stored distinctly; time-zone display/close policy remains owned by the profile calendar decision.
- **Freshness thresholds and provider request budgets**: Concretely documented as engineering defaults during implementation, calibrated to provider terms and measured behavior without assuming real-time guarantees.
- **Cache scope across profiles**: Whether public facts are stored per-profile or in a shared public cache is an implementation/privacy review detail; session isolation and no private data leakage are fixed requirements.
- **Sector mapping maintenance**: The nine-family taxonomy and Other are fixed by R5.1, but the exact reviewed providers and versioned classification/turnover mappings remain implementation review items under OQ-009. Changing a mapping must preserve source/version provenance for cached facts and must not be treated as a provider permission expansion.

## Risks / Trade-offs

- Providers may change terms, endpoints, or rate limits; optional enablement, cache labeling, and manual fallback reduce dependency but cannot guarantee availability.
- Partial/stale data can be mistaken for current values; strict freshness labels and warnings are essential.
- Broad public requests reduce holdings disclosure but may fetch unneeded symbols and consume bandwidth; request minimization and provider policy balance this.
- Caching improves offline use but can preserve stale data; age labels and successful-refresh replacement rules are required.
- Crypto/bond open decisions limit MVP market coverage; keeping identities/conventions explicit avoids dangerous guesses.
- Session cancellation adds race complexity but is necessary because provider requests are asynchronous and profile-scoped.
