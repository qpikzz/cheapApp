# Design: add-currencies

## Context

Currency handling spans Statement rows, manual account balances, holding valuations, plan snapshots, and future budget summaries. The authoritative model is in master section 7.08 and DEC-004: one immutable base currency, one reversible display selector, and native currency on each object. This design makes that model testable by defining roles, dated rate facts, normalization, conversion formula, offline and incomplete states, exact arithmetic, and ownership boundaries. B0 has no currency or rate code.

## Goals / Non-Goals

**Goals:**

- Preserve original money and dated conversion facts without rewriting history when the user changes display currency.
- Normalize official rate nominals and directions before applying the exact conversion formula.
- Support manual overrides and latest cached rates offline with explicit source/date/age labels.
- Keep missing rates pending or incomplete instead of zero, future, or invented.
- Use exact-decimal checked arithmetic with a versioned precision/rounding policy and no binary floating point.
- Keep cross-capability conversions consistent for Statement, Accounts, Holdings, and Planning.

**Non-Goals:**

- No crypto token identity or price discovery; Holdings owns token positions and Market data owns provider transport.
- No speculative rate graph, black-market rates, or automatic selection of an unrelated currency triangulation that is not documented.
- No mutable base currency and no history rewrite when display currency changes.
- No plan allocation or budget recommendation arithmetic beyond supplying conversions and exact arithmetic.
- No network requirement for basic budgeting; manual and cached paths remain usable offline.

## Decisions

- **Currency catalog and roles**: Supported fiat codes are exactly `RUB`, `USD`, `EUR`, `JPY`, `CNY`, `GBP`, `TRY`, `KZT`, `BYN`, and `AED`. Each profile has one immutable base accounting currency chosen at creation. Display currency is a profile-scoped reversible view selection initialized to the base currency (engineering default) and can be changed to any supported currency. Native currencies are stored per object: Statement original currency, account native currency, holding quote currency, and plan selected currency. Display changes affect views and new-entry defaults only; they never rewrite base, native currencies, original amounts, or stored facts.
- **Transaction/valuation dates**: Conversion requests carry a complete calendar date. Rates effective after the requested date are never used, even if cached or returned by a provider. Transaction-date, valuation-date, and save-time are distinct contexts and must not be conflated; profile time-zone boundaries remain OQ-004.
- **Rate facts**: A canonical Bank of Russia rate observation contains a currency code, effective date, published nominal `N`, published RUB value `R`, published direction/meaning, provider/source, retrieval time when available, and normalized `rub_per_unit`. If the provider publishes `N units = R RUB`, normalized rate is `R / N` RUB per one unit. If a direction is inverse, it is converted explicitly and the original direction metadata is retained. `RUB` has exact unit rate 1 and needs no provider quote. Every rate fact stores provenance, effective date, nominal, and manual/cached flags; source precision is preserved without pre-rounding.
- **Conversion formula**: With `S` = RUB per one source unit and `T` = RUB per one target unit, convert amount `A` as `A * S / T`. Example: RUB has S/T = 1; converting USD to RUB uses `S = RUB per USD` and `T = 1`; converting USD to EUR uses both per-unit RUB rates. Identical source and target currencies return the original amount unchanged, without a rate lookup.
- **Official and manual rates**: Official Bank of Russia rates effective on the requested date are the default. A user may enter a valid manual rate override with positive rate, positive nominal, explicit direction, effective date, source `manual`, and an optional note. A manual override is stored with that conversion/object so later provider refreshes cannot overwrite it. Applying a manual override to one statement row or entry does not silently rewrite unrelated objects or the official cache; a dated manual rate may be explicitly offered for other conversions on that date. Invalid zero/negative/non-decimal rates are rejected while preserving input. A12 uses a manually rated offline transaction.
- **Offline cache and fallback**: With no network, Currencies looks for the latest cached official rate effective on or before the requested date. If available, it is offered with its effective date and age; when selected, it is recorded as official-cached (not as exact-date current), with the original effective date and age label. A future-dated cached rate is ineligible. If no usable cached/manual rate exists, conversion returns pending or incomplete and complete totals exclude the unresolved value. No conversion silently replaces an unavailable rate with zero.
- **Manual price/rate privacy boundary**: Currencies sends only currency codes and dates when requesting provider rates through Market data. It never sends amounts, account balances, statement rows, quantities, filenames, or credentials. Provider transport, rate limits, backoff, cancellation, and legal/provider coverage review belong to Market data (OQ-009); this design works with manual and cached rates when providers are disabled.

### Exact arithmetic and rounding

- **Authoritative representation**: Money, rates, nominals, and computed conversions use exact decimal or rational representation with checked arithmetic. Binary floating-point types are forbidden for storage or conversion computation. Decimal strings cross the TypeScript boundary. Overflow or impossible precision is reported as an error, never wrapped or silently clamped.
- **Versioned policy**: Conversion facts record the policy version (initially `currency-policy-v1`). Policy metadata is versioned so later changes do not silently reinterpret stored facts.
- **Fiat minor units**: Under `currency-policy-v1`, `JPY` uses 0 minor digits; `RUB`, `USD`, `EUR`, `CNY`, `GBP`, `TRY`, `KZT`, `BYN`, and `AED` use 2 minor digits. Authoritative monetary input for a supported fiat amount must be representable at that currency's minor unit unless it is a rate, quantity, or unit-price field with its own policy.
- **Rate and intermediate precision**: Preserve source rates and nominals exactly and do not round normalized per-unit rates before calculation. Intermediate arithmetic uses exact rational arithmetic or checked decimal with at least 12 fractional decimal digits and enough integer capacity for expected values. Intermediate results are never rounded to display precision and then reused.
- **Single final rounding**: Round a final target monetary result to the target currency's minor units using round-half-away-from-zero under `currency-policy-v1` (for example 1 USD at 90.125 RUB/USD becomes 90.13 RUB; 1 USD at 150.75 JPY/USD becomes 151 JPY). Round only once at the final defined target boundary. Conversion rates, unit prices, and quantities are not rounded under this monetary rounding rule; `Holdings` owns exact quantity/price precision.
- **No repeated rounded conversion**: Derived calculations keep original amounts and dated rate facts. A displayed rounded value is never fed into another conversion, total, or stored base equivalent. If an amount is converted for a Statement base equivalent or plan freeze, the stored original and rate facts remain the authoritative inputs for later conversions. Rounding/allocating a distributable total across accounts remains the future `budget-summary` boundary using deterministic allocation.
- **Policy changes**: A later precision policy applies to newly computed facts/conversions and clearly marked display policy; it must not rewrite already frozen Statement/Plan base equivalents. Rebuildable valuations may recompute under the new policy only when explicitly migrated with version recorded.

## Cross-Capability Rules

- **Statement**: New rows default to active display currency and may override. Before save, Currencies returns a preview with original amount/currency, converted result, base equivalent, rate source/effective date/nominal/manual status. Saved rows retain original money and immutable conversion facts; historical reports use those facts, not later rates or display selection. Missing rate stays visibly pending/incomplete and is excluded from complete totals. Refunds obey the same rules as separate income rows.
- **Accounts**: Manual cash balances in an account's native currency convert to base/display using valuation-date rates when Account value is requested. Cash entered in another currency for a manual observation previews conversion into account native currency, records the original foreign input/rate facts with the saved native balance, and rounds once to native minor units. Revaluation from rate changes updates capital values only. Missing rate makes affected account/total incomplete. A11: RUB base, USD 100 bought at 90 gives RUB 9,000 historical expense; USD 1,000 account revalues at 95 to RUB 95,000, and the RUB 5,000 change is absent from income.
- **Holdings**: Quote-currency position values are converted to accounts/reporting/base/display using valuation-date rates from Currencies. Missing conversion marks valuation incomplete. Price/rate changes do not create income. Holdings never implements its own conversion formula.
- **Planning**: Plans retain a selected currency and native target amounts. Actuals are compared in the plan's selected currency using transaction-date conversion facts/rates. A base equivalent is frozen using rate facts available at save time. Copying a plan retains native values and refreshes base equivalents at the copy save time; allocation percentages inherit independently. Planning never converts an already rounded display amount.
- **Budget summary**: Future summary uses the same dated facts and precision policy; allocation rounding is owned there, not silently invented in Currencies.

## Data Flow

```text
Currency selection / conversion request (amount, source, target, date, optional override)
        |
        +--> validate supported codes and positive exact amount
        +--> same currency -> original amount
        +--> resolve rate facts:
        |      manual override (explicit) > official rate for date
        |      > offered latest cached official <= date (with age)
        |      > pending/incomplete (no zero, no future)
        +--> normalize nominal/direction to exact RUB per unit
        +--> exact A * S / T intermediate (no binary float, no pre-rounding)
        +--> single final rounding to target minor units under versioned policy
        |
        v
 preview + immutable conversion facts
        |
        +--> Statement row / manual observation entry / plan base freeze
        +--> Accounts/Holdings derived dated valuation
        +--> display views (reversible; never rewrites stored facts)
```

Provider path:

```text
Currencies -> Market data (currency codes + dates only)
  -> optional Bank of Russia request with limits/cancellation
  -> raw official rates -> Currencies validates/normalizes/caches
  -> conversion uses local exact arithmetic
```

Currencies owns normalized official rate facts, manual overrides, cached eligible rates, and conversion facts. Market data owns optional provider transport/cache envelope and freshness metadata; cached valuation projections are rebuildable and invalidated after rate, manual override, display, or precision-policy changes.

## Ownership Boundaries

- `currencies` owns fiat catalog/roles semantics, rate normalization and selection, official/manual/cached facts, conversion preview/formula/status, precision/rounding policy, and display conversion contract.
- `profiles` owns profile base-currency field and profile-scoped display preference; it delegates validation and conversion meaning to Currencies. Changing display selection must not mutate base.
- `statement` owns rows and persists returned conversion facts; it never calculates rates or rounds independently.
- `accounts` owns observations/net worth and requests dated conversions; it never mutates historical Statement facts.
- `holdings` owns quantity/price/unit and requests dated quote conversions; it does not own fiat rounding policy.
- `planning` owns plan snapshots/selected currency/copy; it uses Currencies to freeze/refresh base equivalents.
- `market-data` owns provider fetching/legal/rate-limit/cache envelope; it never receives user amounts/holdings and never performs conversion.
- `profile-storage` encrypts conversion facts/rate data; `profiles` cancels stale conversion/profile operations on switch.

## Error Paths and Edge Cases

- Unsupported currency code or attempted base-currency change: reject with explanation, leave profile unchanged.
- Display switch: missing conversion for some rows marks those views incomplete; original amounts/native currencies remain visible; switching back restores the prior display exactly without modifying stored data.
- Manual rate zero, negative, non-numeric, missing date/nominal/direction: reject and keep input; do not fall back silently if the user intended an override.
- Official rate unavailable for requested date: attempt eligible cached rate <= date and show age, or mark pending/incomplete; future rates excluded.
- Provider outage/timeout/cancel: keep valid cached/manual rates; no partial total hides unresolved entries; other features stay usable.
- Corrupt or incomplete conversion facts on a saved row: treat as incomplete/error, do not infer from text or zero; recovery requires user action or repair, never silent overwrite.
- Cross-year/leap-day dates: rate lookup uses full calendar dates and year; no month-name-only lookup. Calendar/time-zone policy remains OQ-004.
- Repeated display switching: conversions always start from original stored amount/facts, never the previously rounded display.
- Plan copy after rate change: native values remain, new base equivalent uses copy save-time rate; original plan's frozen base equivalent remains unchanged.
- Profile switch while conversion/rate fetch pending: cancel/isolate via session generation; late results cannot write into the destination profile.

## Open Decisions

- **OQ-009 Quote-provider legal terms and coverage**: Required before enabling live Bank of Russia fetching through Market data; manual and cached rates work independently. Provider terms do not change the conversion formula or accuracy rules.
- **OQ-004 Profile calendar and time-zone policy**: Calendar dates are stored separately from instants; close-boundary and time-zone display behavior must be defined by the profile policy before implementation.
- **Precision policy details**: `currency-policy-v1` values above are reviewable engineering defaults; changes must be versioned and must not rewrite already frozen conversion facts.

## Risks / Trade-offs

- Single target rounding can make displayed components differ by a minor unit from a separately rounded aggregate; totals must compute from exact unrounded values before final rounding and label policy rather than force arithmetic on rounded figures.
- Cached fallback preserves offline usability but may be stale; visible age/source and optional manual entry are mandatory.
- Immutable base and frozen facts protect history but mean correcting a prior row requires explicit edit/correction workflow rather than changing base/display.
- Manual overrides can diverge from official rates; scoped provenance makes that visible and prevents silent propagation.
- Offline support for historical valuations depends on available cached/manual facts; partial history must be marked incomplete, not backfilled with current rates.
