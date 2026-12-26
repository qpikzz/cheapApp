# Spec Delta: currencies

## Purpose

Define CheapApp currency roles, dated fiat conversion and preview facts, official/manual/cached rate handling, cross-currency valuation and planning rules, and exact precision/rounding for the ten supported currencies without binary floating point or invented rates.

## ADDED Requirements

### Requirement: Supported fiat currencies and role separation

CheapApp SHALL support RUB, USD, EUR, JPY, CNY, GBP, TRY, KZT, BYN, and AED. Each profile MUST have one immutable accounting base currency, one reversible display-currency selection, and native currencies on financial objects. The display selector MUST change views and new-entry defaults without rewriting base currency, native currencies, or stored facts.

#### Scenario: All ten fiat codes are available

- **WHEN** a profile exposes base, display, or object currency choices
- **THEN** each of the ten supported fiat codes is selectable where that role permits, and unsupported codes are rejected

#### Scenario: Immutable base cannot be changed by display selection

- **WHEN** the user changes the profile display currency
- **THEN** the immutable accounting base currency, object-native currencies, and stored conversion facts remain unchanged

### Requirement: Reversible display-currency round-trip

Switching the display currency away and back SHALL restore the original displayed view without rewriting stored values or conversion facts. New Statement and entry defaults SHALL follow the active display currency while allowing explicit native/original currency override.

#### Scenario: A12 display round-trip preserves original values

- **WHEN** a user switches from base currency to a display currency and back
- **THEN** original amounts and currencies are unchanged and displayed values return to the prior view without creating or modifying rows

### Requirement: Conversion preview and persisted facts

Before saving an entry converted from another currency, Currencies SHALL preview original amount and currency, converted amount, base equivalent, rate source, effective date, nominal units, and manual-override status. Saved conversion-dependent entries and frozen plan base equivalents MUST persist immutable conversion facts; later provider refreshes or display changes MUST NOT rewrite frozen facts.

#### Scenario: Preview shows source and dated conversion facts

- **WHEN** the user enters a USD amount in a RUB-based profile with an available dated rate
- **THEN** the preview shows the original USD amount, converted RUB result, base equivalent, rate source, effective date, nominal units, and manual-override status before save

#### Scenario: Historical frozen facts survive later rate changes

- **WHEN** a saved Statement expense has stored conversion facts and a later provider refresh changes that currency's cached rate
- **THEN** the saved expense keeps its original amount and stored base/equivalent facts until the user explicitly edits that row

### Requirement: Conversion formula and nominal normalization

Currencies SHALL convert using RUB per one source unit `S` and RUB per one target unit `T` as `A * S / T`, with RUB unit rate 1. Published Bank of Russia nominal units and quote directions MUST be normalized exactly to per-one-unit RUB rates before conversion; source rate, nominal, direction, and effective date MUST be retained.

#### Scenario: USD to RUB uses unit rate and formula

- **WHEN** 100 USD is converted to RUB at 90 RUB per one USD
- **THEN** Currencies computes and returns exactly 9,000 RUB under the documented precision policy

#### Scenario: Published nominal is normalized before conversion

- **WHEN** a provider publishes a rate for 100 units of a currency at 17.1234 RUB per 100 units
- **THEN** the normalized rate is 0.171234 RUB per one unit and the conversion uses that exact per-unit rate without treating the nominal value as one unit

#### Scenario: Cross-currency conversion uses both per-unit RUB rates

- **WHEN** an amount in one non-RUB currency is converted to another non-RUB currency on a date with both normalized rates
- **THEN** Currencies applies `A * S / T` using RUB per unit for source and target without binary floating point

### Requirement: Official rates and manual overrides

Official Bank of Russia rates effective on the transaction or valuation date SHALL be the default rate source. A user SHALL be able to enter a manual override with positive rate, positive nominal, explicit direction, effective date, and manual source; the override MUST persist for that conversion or object and MUST NOT be overwritten by later provider refreshes.

#### Scenario: A12 offline manual-rated transaction retains its facts

- **WHEN** the user records a transaction offline with a manually entered rate, nominal, direction, and effective date and later switches display currency and back
- **THEN** the transaction retains the manual rate, effective date, source, and original amount

#### Scenario: Later provider refresh does not overwrite a manual override

- **WHEN** a manual rate override is saved for a conversion and a provider later publishes a different rate for that date
- **THEN** the saved manual override and its stored conversion facts remain unchanged

#### Scenario: Invalid manual override is rejected

- **WHEN** the user enters a zero, negative, non-decimal, or undated manual rate
- **THEN** Currencies rejects the override with an actionable error and preserves existing conversion facts

### Requirement: Offline cached rates and unavailable conversion

Without network access, Currencies SHALL offer the latest cached rate effective on or before the requested date, show its effective date and age, and allow manual entry. It MUST NOT use a future-dated rate silently or invent a rate; if no usable rate exists, the conversion MUST be marked pending or incomplete and excluded from complete totals rather than treated as zero.

#### Scenario: Offline cached rate is offered with age

- **WHEN** the network is disabled and a cached official rate exists for an earlier eligible date
- **THEN** Currencies offers that rate with its effective date and age, records it as cached if selected, and still allows manual entry

#### Scenario: Future-dated rate is not used for an earlier request

- **WHEN** the only cached rate is effective after the requested transaction or valuation date
- **THEN** Currencies does not apply it and reports the conversion pending or incomplete

#### Scenario: No usable rate is pending not zero

- **WHEN** no official, eligible cached, or manual rate exists for a required conversion
- **THEN** the conversion is marked pending or incomplete, is excluded from complete totals, and no zero or fabricated rate is stored

### Requirement: Incomplete conversion status and resolution

Invalid supplied rate input MUST be rejected before save, while a valid saved entry lacking a usable rate MAY remain visibly pending or incomplete. Pending entries MUST be excluded from complete converted totals and MUST NOT be treated as zero. Resolving a pending entry with an explicit valid rate MUST update its stored conversion facts once and refresh affected Statement, Planning, Budget Summary, and Dashboard projections once without duplicate rows or account mutations.

#### Scenario: Valid saved entry stays pending without a usable rate

- **WHEN** a RUB-based profile saves a valid USD 100 expense while no usable conversion rate exists
- **THEN** the saved row keeps original USD 100 with visible pending or incomplete conversion status, is excluded from complete converted totals, and stores no zero or guessed rate

#### Scenario: Resolving a pending entry refreshes consumers once

- **WHEN** a RUB-based profile has RUB 10,000 income and a valid USD 100 expense saved as pending, and the user explicitly supplies a manual rate of RUB 90 per USD
- **THEN** the expense conversion facts update once to RUB 9,000, the actual delta becomes RUB 1,000 once, affected Statement, Planning, Budget Summary, and Dashboard projections refresh once, and no duplicate row or account balance change occurs

### Requirement: Aggregate rounding boundary

Totals and derived aggregates SHALL be computed from exact unrounded original amounts and dated conversion facts, then rounded once at the final target monetary boundary. Rounded row display values MUST NOT be summed to produce aggregates. Statement, Planning, Budget Summary, and Dashboard MUST agree on aggregate amounts and visibly explain any one-minor-unit difference from displayed row sums.

#### Scenario: Combined expense rounds once instead of summing rounded rows

- **WHEN** a RUB-based month contains two USD 1 expenses at RUB 90.125 per USD, each displayed as RUB 90.13
- **THEN** the exact combined expense rounds once to RUB 180.25, not RUB 180.26, and the one-kopeck difference from the displayed row sum is visibly explained

#### Scenario: Aggregate rounding yields one distributable surplus

- **WHEN** RUB 200 income and those two USD 1 expenses are aggregated for the RUB month
- **THEN** Statement, Planning, Budget Summary, and Dashboard agree on RUB 180.25 combined expense and RUB 19.75 distributable surplus, and allocation starts from that aggregate surplus with deterministic remainder allocation

### Requirement: Cross-currency account and holding valuation

Cash entered in a currency other than an account's native currency SHALL preview conversion into the account currency. Account balances, Holdings quote values, and applicable entries SHALL convert using valuation-date or transaction-date rate facts; rate and price revaluation MUST update capital views only and MUST NOT create Statement income or expense.

#### Scenario: A11 revaluation preserves expense and excludes gain from income

- **WHEN** a RUB-based profile records a USD 100 purchase at RUB 90 per USD and a USD 1,000 account later revalues at RUB 95 per USD
- **THEN** the historical expense remains RUB 9,000, the account value is RUB 95,000, and the RUB 5,000 revaluation change is absent from income

#### Scenario: Foreign cash entry previews account native conversion

- **WHEN** the user records cash in a foreign currency for a monetary account with a different native currency
- **THEN** Currencies previews the conversion into the account's native currency and saves conversion facts alongside the native balance

#### Scenario: Missing conversion marks valuation incomplete

- **WHEN** an account or holding valuation requires a currency conversion and no usable dated rate exists
- **THEN** the affected valuation is incomplete and no revaluation is posted to income or expense

### Requirement: Plan currencies, frozen equivalents, and copy refresh

Plans SHALL retain their selected currency and native target values. Actuals SHALL be compared in the plan's selected currency using transaction-date rate facts, and a base equivalent MUST be frozen using the rate available at plan save time. Copying a plan MUST retain native values, refresh base equivalents at copy save time, and inherit allocation shares independently. Calculations MUST NEVER convert an already rounded display amount.

#### Scenario: Plan copy refreshes base equivalent without changing native values

- **WHEN** a plan with native target amounts and a frozen base equivalent is copied after the applicable save-time rate changes
- **THEN** the copied plan keeps the native values, receives a new base equivalent at the copy save-time rate, inherits allocation shares independently, and leaves the original frozen base equivalent unchanged

#### Scenario: Plan actuals use transaction-date conversion

- **WHEN** actuals are compared in a plan's selected currency and a transaction has a dated conversion fact
- **THEN** comparison uses that transaction-date conversion or rate rather than a current display rate

### Requirement: Exact monetary arithmetic

Authoritative money and rate storage and computation SHALL use exact decimal or rational representation with checked arithmetic. Binary floating-point MUST NOT be used for authoritative amounts, rates, or conversions, and calculations MUST NOT chain or reconvert previously rounded display output.

#### Scenario: Large exact amounts avoid floating-point drift

- **WHEN** a large amount with fractional minor units is converted using an exact decimal rate
- **THEN** the intermediate and final results match exact rational arithmetic under the versioned policy and overflow fails explicitly rather than wrapping

#### Scenario: Rounded display value is never converted again

- **WHEN** the user changes display currency repeatedly around a conversion
- **THEN** each display conversion starts from the original amount and stored rate facts rather than the previously rounded displayed number

### Requirement: Versioned currency precision and rounding policy

Under engineering-default `currency-policy-v1` (not an owner decision), a versioned currency policy SHALL define fiat minor units, intermediate precision, and single final rounding, and conversion facts MUST record the policy version. JPY MUST use 0 minor digits; RUB, USD, EUR, CNY, GBP, TRY, KZT, BYN, and AED MUST use 2; source rate precision MUST be preserved, intermediates MUST carry at least 12 fractional digits or exact rationals, and final money MUST round half away from zero once.

#### Scenario: Half-unit final RUB conversion rounds away from zero

- **WHEN** 1 USD is converted at 90.125 RUB per USD under `currency-policy-v1`
- **THEN** the rounded final RUB result is 90.13 and the source rate and intermediate were not pre-rounded

#### Scenario: JPY uses zero minor digits

- **WHEN** 1 USD is converted at 150.75 JPY per USD under `currency-policy-v1`
- **THEN** the rounded final JPY result is 151 and no fractional JPY digits are stored

#### Scenario: Policy version does not rewrite frozen facts

- **WHEN** a later currency policy version is introduced
- **THEN** already frozen Statement/Plan converted facts keep their recorded policy version and values until explicitly edited or migrated with version tracking
