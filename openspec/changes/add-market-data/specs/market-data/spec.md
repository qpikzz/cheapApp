# Spec Delta: market-data

## Purpose

Define CheapApp's optional Market Data capability: candidate providers and open policy boundaries, local cached facts and provenance, payload validation and normalization, verified equity sector families and weighting inputs, freshness/stale/partial handling, provider limits and cancellation, privacy/minimal disclosure, profile-session isolation, and honest unavailable-feed behavior without live network requirements.

## ADDED Requirements

### Requirement: Optional client-initiated provider fetching

Market data fetching SHALL be optional, disable-able, and directly client-initiated without a required CheapApp server or shared developer secret. When network or providers are disabled, all budgeting features and manual/cache paths MUST remain usable and no provider request is sent.

#### Scenario: Disabled providers leave budgeting usable

- **WHEN** the user disables network access or all market providers
- **THEN** no provider request is sent and Statement, Accounts, Planning, Budget Summary, manual prices, manual rates, and cached valid facts remain usable

#### Scenario: Fetching works without a shared secret or server

- **WHEN** provider fetching is enabled for a reviewed provider
- **THEN** the client performs the request directly without a CheapApp server or bundled developer secret, and the feature can still be disabled again

### Requirement: Candidate providers and unresolved policy boundaries

Provider candidates SHALL be Bank of Russia (official currency rates, key rate, precious metals), MOEX ISS (market prices, IMOEX), and CoinPaprika (crypto). Provider rights/coverage/availability/rate limits/endpoint stability remain OQ-009; crypto roster and network identity remain OQ-010; bond conventions remain OQ-011; no provider or unsupported instrument is enabled by assumption.

#### Scenario: Unreviewed provider or instrument is not enabled

- **WHEN** provider redistribution/coverage terms are unresolved, a crypto token's identity or network is unverified (including GRAM versus TON), or bond valuation conventions are unresolved
- **THEN** Market Data enables no request or guessed symbol/valuation for that case, keeps the relevant open decision visible, and manual/custom assets remain usable

#### Scenario: Candidate provider availability is not guaranteed

- **WHEN** a candidate provider endpoint is unreachable or its coverage does not include a requested public symbol
- **THEN** the fact is unavailable or incomplete with a clear source/error context rather than assumed current or replaced with another provider's guess

### Requirement: Verified equity sector families and classification

Market Data SHALL classify eligible equities into exactly nine sector families or Other: financials, oil and gas, IT and telecom, metals and mining, electric utilities, consumer, chemicals and petrochemicals, real estate and construction, and transport. Classifications MUST use verified provider data and versioned mappings; unmapped or unverified instruments MUST become Other, and index membership MUST NOT be treated as exchange coverage.

#### Scenario: Verified classification records source and mapping version

- **WHEN** a provider supplies a verified equity classification that maps to a named sector family
- **THEN** the equity entry records that family, provider source, and mapping version, and consumers receive the family without label guessing

#### Scenario: Unmapped equity becomes Other and index coverage is not assumed

- **WHEN** an eligible equity has no verified sector classification or is absent from a market index
- **THEN** Market Data places the unmapped equity in Other, keeps the verified eligible equity available for maps, and fabricates no family or exchange-wide coverage from index membership

### Requirement: Equity turnover and weighting eligibility inputs

Market Data SHALL supply verified return, turnover, provenance, period, and freshness for eligible equity map entries from reviewed providers, while Holdings supplies local position-value inputs. An entry missing a weight required by the selected weighting MUST be excluded from that ranking rather than treated as zero, and Market Data MUST NOT transmit holdings or assume provider rights for classifications.

#### Scenario: Missing turnover is unavailable rather than zero

- **WHEN** an eligible equity lacks a verified turnover fact for the selected period while other equities have turnover
- **THEN** Market Data marks that entry's turnover unavailable, excludes it as a turnover-weighted candidate, and never substitutes zero turnover or guesses from index membership

#### Scenario: Classification uses only reviewed provider data

- **WHEN** a sector mapping or turnover source is proposed for an equity map
- **THEN** it is enabled only under reviewed provider policy with provenance and does not expand access, scrape data, or send private holding quantities

### Requirement: Fact provenance, normalization, and payload validation

Accepted facts SHALL record provider/source, instrument or metric identity, quote currency, nominal units and direction, exact value, effective date/time, retrieval timestamp, delay, and freshness. Responses MUST be validated; malformed, non-finite, invalid non-positive, undated, unknown-unit, or incomplete payloads MUST be rejected without replacing valid cache values or guessing normalization.

#### Scenario: Malformed or unit-incomplete response is rejected

- **WHEN** a provider payload has a malformed number, missing source/currency/unit, missing nominal where required, or invalid date
- **THEN** the response is rejected, any existing valid cached facts remain unchanged, a clear problem is reported, and no guessed value or normalization is stored

#### Scenario: Nominal direction and provenance are retained

- **WHEN** a provider publishes a rate for a nominal number of units or an inverse direction
- **THEN** Market Data retains the original nominal, direction/meaning, effective date, retrieval time, provider source, and exact value so consumers can normalize without losing provenance

#### Scenario: Future-effective fact is not used early

- **WHEN** the only fact available has an effective date after the requested date
- **THEN** Market Data does not apply it to the earlier request and reports unavailable or incomplete for that request while retaining the dated fact with provenance

### Requirement: Effective time, retrieval time, and freshness

Every cached fact SHALL distinguish effective/quote date or time from local retrieval time and provider delay. Consumers MUST receive source, period, effective/retrieval metadata, and freshness; facts older than the documented freshness policy MUST be marked stale or partial and MUST NOT be presented as current.

#### Scenario: Effective and retrieval times are distinct

- **WHEN** a provider returns a quote with an earlier effective date and a provider delay, and the client retrieves it later
- **THEN** the cache stores and exposes the effective date/time, retrieval timestamp with offset, delay, and source separately without conflating them

#### Scenario: Stale fact is marked stale not current

- **WHEN** the latest valid cached fact is older than the documented freshness policy for its metric type
- **THEN** Market Data reports it as stale with its age/source and no consumer may display it as current data

### Requirement: Cache retention and stale or partial responses

Market Data SHALL cache valid facts locally with provenance for offline use. Failed, timed-out, cancelled, invalid, or partial refreshes MUST NOT replace valid cached values with synthetic or failed data; partial responses MAY update only validated items and MUST mark the result partial with missing items unavailable or explicitly labeled.

#### Scenario: Failed refresh keeps last valid cache

- **WHEN** a valid cached fact exists and a later refresh times out, is cancelled, or returns an invalid payload
- **THEN** the original cache fact and its provenance remain intact, the failure is reported, and no zero or placeholder value replaces the cache

#### Scenario: Partial response is labeled and does not synthesize missing items

- **WHEN** a response includes valid data for only some requested symbols or metrics
- **THEN** only validated items update and carry a partial label, while missing items remain unavailable or show labeled prior cache without zero or invented values

### Requirement: Provider limits, timeouts, backoff, and cancellation

Provider access SHALL enforce documented rate limits, bounded concurrency, bounded timeouts, conservative retry/backoff where allowed, and explicit cancellation. Respecting provider constraints MUST take priority over refresh frequency; cancelled or timed-out requests MUST NOT update cache or UI state.

#### Scenario: Rate limiting triggers backoff without blocking budgeting

- **WHEN** a provider signals a rate limit or repeated transient failures occur
- **THEN** Market Data backs off within provider policy instead of retrying in a tight loop, and budgeting/manual data remain usable

#### Scenario: Cancellation or timeout stops state updates

- **WHEN** the user cancels a refresh or its timeout expires, and a late response arrives afterward
- **THEN** the late response is discarded and cache, preferences, and UI remain unchanged

### Requirement: Minimum disclosure and provider privacy

Requests SHALL prefer broad public market requests where feasible. Market Data MUST NEVER transmit account quantities, balances, Statement rows, plan data, filenames, credentials, or AI conversations to providers, and MUST explain that providers can still observe network metadata and requested symbols. No shared developer secret or credential may be embedded in requests or logs.

#### Scenario: Outbound request excludes private financial data

- **WHEN** Market Data requests a quote, rate, or market metric for a profile with accounts, holdings, Statement rows, plans, filenames, and credentials
- **THEN** the outbound request contains only public endpoint parameters, symbols/metrics, and dates, with no account quantities, balances, Statement rows, plan data, filenames, credentials, or AI conversations

#### Scenario: Provider visibility is explained before enabling

- **WHEN** the user enables a provider or reviews its settings
- **THEN** CheapApp explains that the provider can observe network metadata and requested symbols, and no bundled shared secret or credential is sent or logged

### Requirement: Profile isolation and late quote responses

Provider requests, cache writes, and preference updates SHALL be bound to the active profile session. A profile switch, logout, or close MUST cancel or isolate in-flight requests and reject late responses so no previous-profile provider data, preferences, or conversation state appears in or mutates the destination profile.

#### Scenario: A18 profile switch cancels an in-flight quote request

- **WHEN** a quote request is in flight for profile A and the user switches to profile B
- **THEN** profile A's request is cancelled or isolated, profile B shows no profile A request data or private conversation/state, and any late profile A response is rejected without mutating either profile

#### Scenario: Late response after session change cannot update preferences

- **WHEN** a provider response arrives after logout, close, or profile switch for an older session generation
- **THEN** it cannot write cache, refresh preferences, or update UI in the active session and is discarded

### Requirement: Manual fallback and unavailable feeds

Without network access or usable cached facts, Market Data SHALL report unavailable or incomplete for affected metrics and MUST keep manual price/rate fallback and unrelated budgeting usable. It MUST NOT substitute zero or a placeholder price/rate or claim unavailable data is current.

#### Scenario: A21 disabled network leaves other features usable

- **WHEN** the network is disabled and no usable quote exists for a holding
- **THEN** Market Data sends no request and reports unavailable/incomplete, other budgeting features remain usable, no synthetic zero price appears, and dependent capital is marked incomplete

#### Scenario: Offline cache is offered with age and manual fallback remains

- **WHEN** the device is offline and valid cached market facts exist
- **THEN** consumers may use the cached facts with source, effective/retrieval times, age, and stale/current status, while manual prices/rates remain available independently

### Requirement: Untrusted provider content and safe handling

Provider payload text, symbols, and metadata SHALL be treated as untrusted data. Market Data MUST validate types and lengths and MUST NOT execute provider content, load embedded URLs, interpret formulas, or accept unrecognized response structures.

#### Scenario: Unexpected content is rejected as inert data

- **WHEN** a provider payload contains script/HTML/formula-like text or unexpected field types
- **THEN** Market Data rejects or ignores the unsafe content as inert data, loads no embedded URL, executes no code or formula, and preserves existing valid cache
