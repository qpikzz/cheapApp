# Design: add-accounts

## Context

Accounts answer what the user owns and owes on a date. They are observations and derived valuations, not a ledger driven by statement rows. The design separates monetary accounts, which use dated manual cash observations, from brokerage and crypto holding accounts, whose value comes from dated asset quantities and prices owned by Holdings. Currency conversion and precision are owned by Currencies. Accounts supply historical values, shares, charts, and incomplete markers to Planning and Dashboard consumers.

## Goals / Non-Goals

**Goals:**

- Model the five account types with one native currency and stable identity.
- Support manual observations with one value per day, backdating, same-day replacement, and correct history derivation.
- Enforce credit-only negative balances and calculate net worth with actual debt counted once and limits excluded.
- Present account values, shares, charts, and period changes without fabricating missing history or prices.
- Mark incomplete valuations explicitly when a balance, holding price, or conversion rate is unavailable.

**Non-Goals:**

- No statement posting, automatic transfers, recurring balance changes, or inferred cash flow.
- No manual portfolio-total field for brokerage or crypto accounts.
- No trade ledger, cost basis, tax, or realized return accounting.
- No reserve selection or coverage calculation ownership; `budget-summary` owns those decisions.
- No fabricated intraday data, zero prices, or synthetic observations for missing dates.

## Decisions

- **Account model**: Each account has stable `id`, editable `name`, immutable `type`, one immutable `native_currency`, an optional editable display `color` used only for visual accent, and type-specific data. Types are exactly `debit`, `savings` (including deposits), `brokerage`, `crypto`, and `credit`. Debit, savings, and credit are monetary accounts with dated cash observations. Brokerage and crypto are holding accounts that point to Holdings asset quantities. Type and native currency are fixed after creation so historical valuation units cannot silently change; a user needing another type or currency creates another account. Editing display color changes only presentation and never observations, native currency, valuation, share, or sign.
- **Account lifecycle boundary (engineering default)**: Create and rename are supported. Master does not specify archive/deletion of accounts; in particular, an account referenced by Statement rows, observations, holdings, or plans must not be hard-deleted. Removal/archival UI is deferred for implementation review rather than invented here.
- **Observation record and uniqueness**: A monetary observation has `account_id`, full calendar `date`, exact-decimal `balance` in the account's native currency, and audit timestamps. At most one record exists per `(account_id, date)`. Saving another value for the same date replaces that day's value atomically. Dates are calendar dates, not time-zone-shifted instants; time-zone boundaries remain OQ-004.
- **Balance rule**: On date D, an account's observed balance is the latest observation with date <= D. If no observation exists on or before D, the balance is `unknown`, not zero. No observations are synthesized for missing dates. An account may have no observation and still exist.
- **Correction and recomputation**: Replacing an observation on date T changes the derived balance from T until the next actual observation date (exclusive), where the next observation takes over. Inserting a backdated observation follows the same rule. Removing an observation, if later supported, uses the same recomputation interval. Derived time series and charts are rebuildable projections and are invalidated from the affected interval onward; no Statement row or income/expense event is created.
- **Negative-balance policy (Q08)**: Debit and savings observations must be >= 0; a negative observation is rejected. Only credit accounts may store a negative balance. A credit limit, when present, is metadata for display only and participates in no valuation formula. An unused limit, available credit, or advertised credit is never added to assets and never subtracted from debt.
- **Net worth and shares (owner direction Q08, A13)**: For each account on date D, convert its native observed balance or Holdings valuation to base/display currency using Currencies at valuation date D, or mark it incomplete. Net worth uses each account's signed value once: positive values add and negative credit-only balances subtract as actual debt. This is equivalent to subtracting actual credit debt exactly once and never double-subtracting it. Positive-asset shares and the allocation pie use only positive account values with their denominator labeled; debt is displayed separately rather than forced into a positive-asset percentage.
- **Holdings account valuation**: A brokerage or crypto account has no manual portfolio total. Its native currency is the account's reporting/native currency, while positions carry their own quote currencies and asset identities in Holdings. Account value asks Holdings for dated position valuations and Currencies for dated conversions, following the shared evaluation order: unknown quantity before first observation stays unknown; known zero quantity contributes exactly zero without requiring a quote or FX rate; positive quantity requires valid price and complete conversion. A closed position alone must not mark the account or capital incomplete. If any positive position has missing, stale, or unsupported inputs, the account is incomplete and the total is marked incomplete; known portions may be shown only with an explicit incomplete label and never as a complete total, while unrelated complete accounts stay usable.
- **Valuation date and conversion**: Monetary cash balance native amounts are converted using the valuation-date rate from Currencies, not an observation-date rate, so exchange-rate revaluation changes capital value without creating income. A missing rate produces an incomplete value, never zero. The same valuation-date rule applies to Holdings values.
- **Statement independence (A01)**: A Statement account link is only a reference. Statement create/edit/delete/undo never inserts or edits observations. Observation edits never create income, expense, or Statement rows. Currencies revaluation and Holdings price changes affect capital views only.
- **Charts (engineering default derived from master chart policy)**: Accounts show total and per-account value, type icons, share, an allocation pie, and switchable total/account time series. The time series defaults to a line chart. Candlesticks may be offered only for intervals containing enough genuine dated observations/price facts to derive chronological open, high, low, and close values; otherwise the line view is used and no intraday data is fabricated. Debt is shown separately from positive asset slices, legends/labels state denominators, and charts include accessible textual values rather than relying on color alone.
- **Account list, row editor, and chart controls (R5.1)**: Accounts shows each account row with type icon, signed change, share, and editable display color; activating the row opens the account editor for that account. The add-account action sits below the account list, and charts sit below accounts. Editing display color updates presentation only and changes no observation, native currency, or value. Charts sit beneath the list and include line and candlestick view controls only when genuine observations qualify for candlesticks; each control exposes an accessible localized label and glyph, and the selected view is conveyed by more than color. Identity and sign never depend on color or chart glyph alone; theme tokens and locale come from `personalization`, while Accounts owns the control state and chart view facts.
- **Period change baseline (engineering default derived from proposed chart policy)**: For a selected week, month, or year ending at reference date E, the period-end value is `valueAt(E)`; the starting value is `valueAt(S)` at the period start date, computed with the same on-or-before lookup. Absolute change is `end - start` when both values are complete. Percentage change is `(end - start) / start * 100` only when both are complete and the baseline is positive and not otherwise misleading (for example, not a debt-only negative baseline or divider by zero). Otherwise percentage is shown as unavailable, with an explanation; it is never filled with a fabricated number. A baseline of 100 and end value of 110 yields +10 and +10%.
- **Valuation at date D**: For each monetary account, `value(D) = latestObservationOnOrBefore(D) * rate(native -> display or base, D)`. For holding accounts, `value(D) = sum(positionValue(D))`, applying the shared order per position: unknown quantity is incomplete, known zero quantity contributes exactly zero without price or FX, and positive quantity contributes `normalizedQuantity(D) * normalizedUnitPrice(D) * rate(quote -> base/display, D)` delegated to Holdings and Currencies. Net worth and total use converted values for D.
- **Reserve selection boundary**: If an account record carries reserve-selection association as a profile preference, `budget-summary` owns the selection meaning and coverage calculation; Accounts only exposes stable IDs, values, and completeness flags.

## Ownership Boundaries

- `accounts` owns account identity/type/native currency/editable display color metadata, monetary observations, balance lookup, credit rules, net worth and total account valuation, shares, period changes, account list/editor presentation state, account chart view data and accessible line/candlestick controls, and incomplete-account flags.
- `holdings` owns asset/position identity, dated quantities, price normalization, quote facts, and position valuation. Accounts never stores a manual brokerage/crypto portfolio total.
- `currencies` owns rate selection, conversion formula, display currency conversion, precision/rounding, and missing-rate semantics.
- `statement` owns row data and optional account references; it cannot mutate observations.
- `planning`/`budget-summary`/`dashboard` consume account values, shares, incomplete flags, and (for coverage) user-selected accounts; they must not duplicate net-worth or valuation formulas.
- `profile-storage` owns encrypted serialization/migration; `profiles` owns profile isolation and cancellation. AI and imports must call account commands rather than direct payload writes.
- `personalization` owns locale, theme tokens, accessible labels/focus behavior, and fixed shell context; Accounts owns account rows, editor behavior, display-color presentation, and chart-control semantics within that shell.

## Data Flow

```text
Manual observation save (account_id, date, value)
  -> validate type and credit-only negative rule
  -> upsert one observation for (account_id, date)
  -> recompute derived balance/time series from date to next actual observation
        |
        +--> Accounts valuation on D
               |-- monetary: latest balance <= D
               |-- holding: Holdings normalized quantity * price
               +--> Currencies dated conversion to base/display
                       |
                       v
             account value + completeness flag
                       |
        +--------------+------------------+
        v                                 v
 net worth / share / charts       future budget-summary / dashboard
```

Cached time series, totals, and chart points are rebuildable derived data. They are invalidated after observation, holding-quantity, price, rate, display-currency, or account-setting changes.

## Error Paths and Edge Cases

- Negative observation for debit or savings: reject and keep input; no balance change. Negative credit balance is allowed.
- Same-day correction: upsert replaces value; only one observation remains for the day; next-day balance is not created unless explicitly entered.
- Backdated insertion between actual observations: values change through the day before the next actual observation; no Statement row or artificial loss/income is generated.
- Date before first observation: balance is unknown and valuations for that account/total are incomplete, never zero.
- Missing price or rate for a holding/monetary conversion: mark account and dependent total incomplete; keep unaffected features usable and avoid synthetic zeros.
- Unknown/unsupported holding price: Accounts propagates the incomplete/unsupported marker from Holdings; it does not guess a value.
- Credit limit metadata: hidden from value and net-worth math; changing it alone never changes capital.
- Baseline zero or negative/misleading for percentage: show unavailable percentage, label denominator, avoid infinite or nonsense percentages.
- Insufficient genuine observations for candlesticks: use the line chart; do not synthesize OHLC or intraday values. When both views qualify, line and candlestick controls expose accessible labels/glyphs and selected state beyond color, and switching leaves account facts unchanged.
- Account display color edit: activates the row editor, persists only the display color, leaves observations and native currency unchanged, keeps add-account below the list and charts below accounts, and never acts as the sole identity or sign cue.
- Profile switch with pending observation save or chart load: cancel/isolate via session generation; a late response must not write into the destination profile.

## Open Decisions

- **OQ-004 Profile calendar and time-zone policy**: Observation dates and valuation dates are stored as complete calendar dates independent of instants. Time-zone behavior for close boundaries and UI date display remains open; it must not silently shift stored observation dates.
- **OQ-011 Bond valuation conventions**: Holdings keeps bond calculations unsupported until nominal value, accrued interest, and percent-of-face pricing are specified; Accounts will show incomplete holding-account value rather than inventing a bond price.
- **Account removal/archival**: Not specified by the master; design blocks destructive deletion of referenced accounts and leaves any archive UI to implementation review.

## Risks / Trade-offs

- Valuation-date conversion can make capital appear more volatile with FX changes, but that is the intended capital revaluation and is excluded from income.
- Backdated corrections can change historical charts; explicit recomputation is required to keep displayed values consistent.
- Holding accounts can be partially known; showing an incomplete marker is less convenient than a total but avoids false confidence and synthetic zeros.
- Percentage changes can be unavailable for zero/negative baselines; this is honest but means some accounts show absolute change only.
- Account type/native currency immutability reduces editing flexibility but protects historical meaning.
