# Tasks: add-market-data

All tasks are planned M1d work and remain unchecked. No Market Data code, live requests, or M1 tests exist during Phase 4/5 documentation authoring.

## 1. Optional provider boundary and open decisions

- [ ] 1.1 Define optional per-provider enablement and refresh preferences with no required server or shared developer secret; verify disabling network/providers prevents requests while budgeting and manual data remain usable.
- [ ] 1.2 Record candidate providers (Bank of Russia currency rates/key rate/metals, MOEX ISS prices/IMOEX, CoinPaprika crypto) behind explicit policy gates; keep OQ-009 rights/coverage, OQ-010 crypto roster/identity, and OQ-011 bond conventions visible and unresolved in code/docs.
- [ ] 1.3 Verify unreviewed provider rights, unverified token identity/network (including GRAM versus TON), or unsupported bond conventions do not trigger requests, guessed symbols, or synthesized valuations.

## 2. Fact schema, validation, normalization, and provenance

- [ ] 2.1 Define cache fact records with provider/source, instrument/metric ID, quote currency, nominal units/direction, exact value, effective date/time, retrieval timestamp, delay, and freshness metadata; add schema/type tests using synthetic fixtures.
- [ ] 2.2 Implement response schema validation: reject malformed, non-finite, zero/negative where invalid, undated, unknown-unit, or incomplete payloads without replacing valid cache or guessing normalization.
- [ ] 2.3 Verify nominal units/directions and source precision are retained (for example a synthetic 100-unit Bank of Russia rate), effective and retrieval times are stored distinctly with offsets, and future-effective facts are ineligible for earlier requests.
- [ ] 2.4 Treat provider text/symbols/metadata as untrusted inert data; reject/unwrap script/HTML/formula-like content and never execute provider content, embedded links, or formulas.
- [ ] 2.5 Define the nine R5.1 sector families plus Other with verified provider classification and versioned mappings; test unmapped or unverified equities become Other, index membership never establishes exchange coverage, and source/mapping version is retained.
- [ ] 2.6 Supply verified return, turnover, period, and freshness eligibility for equity maps; test missing turnover is unavailable and excluded from ranking rather than zero, and no holding quantities, accounts, or position values are transmitted.
- [ ] 2.7 Verify any sector-classification or turnover mapping uses only reviewed provider policy under OQ-009 and does not scrape, bundle prototype data, or expand provider access.

## 3. Cache retention, stale/partial feeds, and manual fallback

- [ ] 3.1 Cache valid facts locally with provenance and freshness for offline use; verify cache updates are atomic and rebuildable after provider/settings changes.
- [ ] 3.2 Verify failed, timed-out, cancelled, or invalid refreshes retain the last valid cached facts and never overwrite them with zero, placeholder, or failed-response values.
- [ ] 3.3 Verify partial responses update only validated items and mark them partial; missing items remain unavailable or retain labeled prior cache without synthetic values.
- [ ] 3.4 Implement documented freshness/staleness policy; verify stale facts show warning/age/source, are never labeled current, and consumers can mark dependent values incomplete.
- [ ] 3.5 Verify offline cached facts show effective/retrieval/source/age labels, no cache yields unavailable/incomplete rather than zero, and manual prices/rates remain usable and independent of provider state.

## 4. Provider limits, cancellation, and session isolation

- [ ] 4.1 Implement per-provider rate limits, bounded concurrency, bounded timeouts, and conservative backoff/retry behavior; verify simulated rate limiting does not create retry storms or block budgeting UI.
- [ ] 4.2 Implement explicit cancellation; verify cancelled/timed-out requests stop updating state and late responses are discarded.
- [ ] 4.3 Bind requests, cache writes, and preference updates to profile session generation; verify A18 profile switch, logout, or close cancels/isolates in-flight quote requests and rejects late responses with no previous-profile data/preferences appearing in or mutating the destination profile.
- [ ] 4.4 Verify provider outage/timeout with simulated fixtures leaves other features usable and only dependent values incomplete (A21 partial coverage; Dashboard/Holdings/Currencies complete their A21 claims in their own changes).

## 5. Privacy, minimal disclosure, and unavailable feeds

- [ ] 5.1 Enforce request allowlists so only public endpoint parameters, symbols/metrics, and dates are sent; verify outbound requests contain no account quantities, balances, Statement rows, plans, filenames, credentials, or AI conversations.
- [ ] 5.2 Provide user-facing explanation that providers can still observe network metadata and requested symbols; verify no shared developer secret or credential is embedded in requests or logs.
- [ ] 5.3 Verify A21 disabled network/no usable quote: Market Data sends no request, reports unavailable/incomplete, personal budgeting remains usable, and no synthetic zero/placeholder price is produced.

## 6. Cross-capability integration and review

- [ ] 6.1 Integrate narrow quote/rate/metric facts and freshness/provenance into Holdings, Currencies, and Dashboard using fixtures; verify consumers never call providers directly and manual overrides remain independent.
- [ ] 6.2 Verify invalid or partial provider data cannot mutate account/position/statement/plan data or trigger transfers/recommendations; only derived valuation/metric projections change.
- [ ] 6.3 Verify equity map integration with Holdings position-value inputs and Dashboard top-four, expanded sector, independent-toggle, and weighting scenarios using synthetic fixtures; confirm missing weights exclude entries and no private holdings reach providers.
- [ ] 6.4 Verify all implementation tests use local synthetic fixtures and simulated outages, never live provider requests; document provider behavior/coverage limits honestly.
- [ ] 6.5 Update traceability, roadmap, memory, and project documentation with actual implementation and test evidence when work begins; do not mark planned scenarios as executed.
- [ ] 6.6 Run strict OpenSpec validation for this change and rerun global validation after edits.
- [ ] 6.7 Stop for human review before implementation, staging, committing, pushing, or archiving.
