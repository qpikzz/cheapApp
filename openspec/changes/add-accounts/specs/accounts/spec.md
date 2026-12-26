# Spec Delta: accounts

## Purpose

Define CheapApp accounts and valuations: five account types, one native currency, dated manual cash observations, credit-only negative balances, debt-aware net worth, holdings-account valuation inputs, charts, and selectable-period changes without account postings.

## ADDED Requirements

### Requirement: Five account types and native currency

Accounts SHALL support exactly five types: debit, savings (including deposits), brokerage, crypto, and credit. Each account MUST have a stable ID, editable name, immutable type, and one immutable native currency. Debit, savings, and credit are monetary accounts; brokerage and crypto are holding accounts valued from dated asset quantities.

#### Scenario: User creates accounts of each type

- **WHEN** the user creates debit, savings, brokerage, crypto, and credit accounts with currencies
- **THEN** each has a distinct stable ID, its selected type, and one native currency that cannot later be changed through ordinary editing

### Requirement: One monetary observation per calendar day

For debit, savings, and credit accounts, users SHALL record manual balance observations with full calendar dates, date selection, backdating, and corrections. At most one observation MUST exist per account per calendar day; saving the same account and date SHALL replace the prior value rather than add a second observation.

#### Scenario: A02 same-day correction replaces the prior observation

- **WHEN** a user corrects a same-day observation from 100,000 to 10,000 and adds no observation for the next day
- **THEN** exactly one observation of 10,000 exists for that date, and no artificial loss or new statement row appears the next day

### Requirement: On-or-before lookup and interval recomputation

On date D, a monetary account's balance SHALL be the latest observation on or before D. Before the first observation the balance MUST be unknown, not zero; missing dates MUST NOT receive synthetic observations. Inserting or replacing an observation SHALL recompute derived values from that date through the next actual observation only.

#### Scenario: A03 backdated observation corrects the derived interval

- **WHEN** day 1 has balance 10, day 5 has balance 40, and the user inserts balance 20 on day 3
- **THEN** day 2 reads 10, day 4 reads 20, and day 5 reads 40, with no inferred statement entries

#### Scenario: Before first observation the balance is unknown

- **WHEN** a user requests an account valuation on a date before that account's first observation
- **THEN** the account value is marked unknown or incomplete rather than zero

### Requirement: Statement and balance independence

Statement rows and account observations SHALL remain independent. Recording, editing, deleting, undoing, or duplicating a linked statement row MUST NOT change an account observation or holding quantity, and writing or correcting an observation MUST NOT create or change income, expense, or statement rows.

#### Scenario: A01 linked expense leaves the manual balance unchanged

- **WHEN** the user records a linked expense of 500 against a manual balance of 10,000
- **THEN** expense totals rise by 500 while the account balance remains 10,000

#### Scenario: Balance correction creates no statement activity

- **WHEN** the user backdates or replaces a manual balance observation
- **THEN** statement rows and income and expense totals remain unchanged

### Requirement: Credit debt and excluded limits

Only credit accounts SHALL permit a negative balance; debit and savings MUST reject negative observations. Net worth MUST count actual credit debt once using each account's signed converted value and MUST exclude unused credit limits or available credit from value, net worth, and allocation.

#### Scenario: A13 net worth subtracts debt once and excludes the limit

- **WHEN** assets total 100,000, actual credit debt is 12,000, and the credit limit is 80,000
- **THEN** net worth is 88,000 with the 80,000 limit contributing nothing and the 12,000 debt subtracted once

#### Scenario: Debit negative observation is rejected

- **WHEN** the user tries to save a negative balance on a debit or savings account
- **THEN** CheapApp rejects the observation and leaves the account unchanged

### Requirement: Dated valuation and incomplete inputs

Account value on date D SHALL use the dated cash balance or Holdings position values converted by Currencies at valuation-date rates. For holding accounts, unknown quantity stays unknown, known zero quantity contributes exactly zero without a quote or FX rate, and positive quantity requires valid price and conversion; missing inputs MUST mark dependent valuations incomplete, not zero. Revaluation MUST NOT create statement income.

#### Scenario: A11 account revaluation stays out of income

- **WHEN** a USD 1,000 account revalues at RUB 95 per USD in a RUB-based profile
- **THEN** the account value becomes RUB 95,000 and the RUB 5,000 change is absent from statement income and expense

#### Scenario: A21 inaccessible positive holding price leaves capital incomplete

- **WHEN** no usable price exists for a positive holding in a brokerage or crypto account
- **THEN** that account and dependent capital totals are marked incomplete, no synthetic zero price is used, and other features remain usable

#### Scenario: Known zero holding contributes zero without price or FX

- **WHEN** a holding account's latest dated quantity is zero on date D and no usable quote or FX rate exists
- **THEN** that position contributes exactly zero, the closed position alone does not mark the account or capital totals incomplete, and no price is fabricated

#### Scenario: Incomplete holding does not hide complete accounts

- **WHEN** one brokerage or crypto position is unknown, stale, or missing a conversion while another account has complete dated inputs
- **THEN** the complete account remains usable and displays its value, while only totals depending on the incomplete holding are marked incomplete

### Requirement: Holdings account valuation boundary

Brokerage and crypto accounts SHALL derive current and historical value from dated asset quantities and normalized prices owned by Holdings and conversions owned by Currencies. Known zero quantity contributes zero without price or FX, unknown quantity stays unknown, and positive quantity requires valid price and conversion. They MUST NOT accept a manually entered portfolio total or fabricate unavailable values.

#### Scenario: Manual portfolio total is rejected for a holding account

- **WHEN** a user attempts to enter a manual total value for a brokerage or crypto account instead of asset quantities
- **THEN** CheapApp rejects the total input and requires dated asset quantities through Holdings

#### Scenario: Closed holding account needs no quote to show zero

- **WHEN** every position in a holding account has a latest dated quantity of zero and no usable quote exists
- **THEN** the holding account value is exactly zero and complete without a fabricated price, while a position before its first quantity observation remains unknown

### Requirement: Account charts and debt presentation

Accounts SHALL show total and per-account value, type icons, share, an allocation pie, and switchable total/account time series with a line chart as the default. Debt MUST be shown separately from positive asset slices with labeled denominators. Candlesticks MAY appear only for intervals with enough genuine dated observations for chronological open, high, low, and close; fabricated intraday data is prohibited.

#### Scenario: Default line chart and separated debt presentation

- **WHEN** the user opens Accounts with positive assets and credit debt
- **THEN** the time series uses a line chart by default, the allocation pie excludes debt from positive-asset slices, and debt appears in a separately labeled element

#### Scenario: Candlestick requires genuine observations

- **WHEN** an interval has too few genuine dated values to determine open, high, low, and close
- **THEN** CheapApp does not show a candlestick for that interval and fabricates no intraday values

### Requirement: Account list editor and chart controls

Accounts SHALL present each account's signed change and share, type icon, and editable color, MUST open the account editor from its row, and MUST place the add-account action below the accounts list and charts below the accounts. Line and candlestick controls MUST expose accessible labeled glyphs, and identity or sign MUST NOT depend on color or chart glyph alone.

#### Scenario: Account row opens editor and add action sits below the list

- **WHEN** the user activates an account row and edits its display color
- **THEN** the account editor opens for that account, the color updates without changing observations or native currency, and the add-account action remains below the list

#### Scenario: Line and candlestick controls have accessible labeled glyphs

- **WHEN** a keyboard or screen-reader user reaches the chart controls for an account with enough genuine observations for both views
- **THEN** line and candlestick options expose accessible labels and glyphs, the selected view is conveyed by more than color, and switching views leaves account facts unchanged

### Requirement: Selectable period absolute and percentage change

Absolute change for a selectable week, month, or year period SHALL compare the period-end value with the latest known value on or before the period start. Percentage change SHALL appear only when both endpoint values are complete and the baseline is positive and not misleading; otherwise it MUST show unavailable with an explanation rather than a fabricated value.

#### Scenario: Positive baseline shows absolute and percentage change

- **WHEN** the selectable period starts at 100 and ends at 110
- **THEN** Accounts shows an absolute change of +10 and a percentage change of +10%

#### Scenario: Zero baseline disables percentage change

- **WHEN** the period baseline is zero or otherwise not a usable positive baseline
- **THEN** Accounts shows the available absolute change if complete and shows percentage change as unavailable, never infinite or invented

### Requirement: Profile-isolated account writes

Account observations, chart loads, and valuation requests SHALL be scoped to the active profile and session. A profile switch or logout MUST cancel or isolate in-flight work and reject late writes so no previous-profile account can mutate the destination profile.

#### Scenario: Delayed account save is rejected after profile switch

- **WHEN** a profile switches while an account observation save is pending
- **THEN** CheapApp cancels or rejects the late operation and leaves the destination profile accounts unchanged
