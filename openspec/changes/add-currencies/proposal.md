# Proposal: add-currencies

## Why

A profile can hold accounts, transactions, and plans in several currencies while keeping one accounting view. The spreadsheet approach risks rounding drift, reusing a display currency as if it rewrote stored money, and disappearing or invented exchange rates. CheapApp needs explicit currency roles, dated conversion facts, reversible display selection, normalized official rates and manual overrides, and offline/incomplete states. DEC-004 records the binding currency model; A11 and A12 exercise revaluation, display round-trip, and offline manual rates.

## What Changes

- Support RUB, USD, EUR, JPY, CNY, GBP, TRY, KZT, BYN, and AED with immutable accounting base currency per profile, reversible display-currency selection, and native currency on financial objects.
- Keep one profile-scoped display-currency preference shared by the shell header and Settings: either control changes the same selection immediately, both display the current value, and all views and entry defaults update from that single preference without duplicate storage.
- Add dated conversion preview and facts for original amount, converted amount, base equivalent, rate source, effective date, nominal units, and manual overrides.
- Use Bank of Russia rates effective on the transaction or valuation date by default, normalize published nominal units and quote directions, and apply `A * S / T` with RUB unit rate 1.
- Allow manual rate overrides with effective date and source, retain them across refreshes and display changes, and support latest cached rates no later than the requested date with visible age.
- Mark missing/future-only/malformed rates pending or incomplete, never zero or invented; separate invalid rate input from valid saved pending conversion, keep pending rows excluded from complete totals, resolve them once with an explicit valid rate, and revalue balances and holdings at dated rates without creating income or expense.
- Retain plan selected currencies, compare actuals at transaction-date rates, freeze base equivalents at save time, refresh them on plan copy, and prohibit repeated conversion of rounded display values.
- Define exact-decimal checked arithmetic, versioned fiat minor units, intermediate precision, single final aggregate rounding, and consistent consumer reconciliation without binary floating point; label `currency-policy-v1` an engineering default and define deterministic remainder allocation for distributable surplus.
- Reconcile R5.1 display-currency control synchronization and ownership with Personalization, Profiles, and Dashboard while preserving conversion, history, and rounding rules.
- Do not implement currency code or tests during this Phase 5 documentation update.

## Capabilities

### New Capabilities

- `currencies`: Currency catalog and roles, conversion preview and stored facts, dated official/manual/cached rates, normalization and formula, cross-currency valuation and planning rules, and exact precision/rounding policy.

## Non-Goals

- No crypto price feeds or asset identities; Holdings and Market data own those with Currencies providing fiat conversion.
- No mandatory provider network call, central exchange-rate service, shared secret, or claimed real-time rate coverage.
- No mutable base currency, no rewrite of stored history on display change, no use of future rates, and no synthetic zero conversion.
- No plan allocation, budget summary top-up formula, or coverage calculation; those belong to `add-planning` and `add-budget-summary` using Currencies conversions.
- No binary floating-point calculations for authoritative money.

## Dependencies

- Binding currency model from master section 7.08 and durable decision DEC-004; acceptance examples A11 and A12; R5.1 synchronized header/Settings display-currency controls.
- `add-profiles` stores immutable base currency and one profile-scoped display-currency preference; `add-personalization` renders the header and Settings controls from that shared preference.
- `add-profile-storage` stores conversion facts and rate data inside the encrypted profile with safe replacement/migration.
- `add-statement`, `add-accounts`, `add-holdings`, `add-planning`, `add-budget-summary`, and `add-dashboard` consume conversion contracts and dated facts without duplicating the formula or precision policy.
- `add-market-data` owns optional Bank of Russia provider fetching, rate limits, caching envelope, and provider legal review; Currencies owns normalized rate semantics and conversion.
- Open decisions OQ-009 provider legal terms/coverage and OQ-004 calendar/time-zone policy; OQ-010 and OQ-011 belong to Holdings.

## Impact

Future M1b implementation adds currency metadata, conversion policy, rate facts and manual overrides, rate cache lookup, preview/apply commands, shared header/Settings display-currency control state, A11/A12 tests, and integration with Statement, Accounts, Holdings, Planning, Summary, Dashboard, and Personalization. This change updates documentation only. Planned tests use synthetic currencies, amounts, nominal units, and offline provider fixtures.
