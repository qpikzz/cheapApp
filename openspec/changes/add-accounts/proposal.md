# Proposal: add-accounts

## Why

A spreadsheet keeps account balances as separate observations, but it is easy to confuse a cash balance with a statement total or to double-count credit debt. CheapApp needs five account types with dated manual observations, credit-only negative balances, independent holdings accounts, and transparent historical valuations. Owner decision Q08 requires subtracting actual credit debt once and excluding unused credit limits.

## What Changes

- Add debit, savings (including deposits), brokerage, crypto, and credit accounts with stable IDs and one native currency each.
- Support manual balance observations for debit, savings, and credit accounts with date selection, backdating, same-day replacement, and at most one observation per account per calendar day.
- Derive account value on date D from the latest observation on or before D, treat balances before the first observation as unknown, and recompute affected periods through the next actual observation without synthetic dates or statement rows.
- Enforce credit-only negative balances, subtract actual credit debt once from net worth, and exclude unused limits from value and allocation.
- Require brokerage and crypto holding accounts to derive value from dated asset quantities owned by Holdings rather than a manually entered portfolio total.
- Add total/per-account values, type icons, shares, allocation pie, switchable time series, and selectable-period absolute and percentage changes with explicit incomplete and baseline handling.
- Do not implement account code or tests during this Phase 3 documentation change.

## Capabilities

### New Capabilities

- `accounts`: Account types, manual dated cash observations, observation derivation and recomputation, credit rules, net worth, account valuations, charts, and historical changes.

## Non-Goals

- No posting from Statement rows, automatic transfers, or balance changes inferred from spending.
- No synthetic observations for missing dates, no fabricated intraday prices, and no automatic account balances from Holdings trades.
- No trade ledger, cost basis, tax, or realized-return accounting; Holdings owns positions and price normalization.
- No credit scoring, available-credit management, or credit-limit contribution to net worth.
- No reserve coverage calculation or budget recommendation ownership; future `add-budget-summary` owns those calculations.

## Dependencies

- Owner decision Q08 and acceptance examples A01-A03, A11, A13, and A21.
- `add-currencies` for dated valuation conversion, precision, and unavailable-rate handling.
- `add-holdings` for dated quantities, price normalization, and holdings valuation inputs.
- `add-statement` for optional account links that never mutate balances.
- `add-profile-storage` and `add-profiles` for encrypted persistence and profile isolation.
- Future `add-planning`, `add-budget-summary`, and `add-dashboard` consume account values and incomplete flags without duplicating valuation rules.
- Open decision OQ-004 calendar and time-zone policy; OQ-011 bond convention affects Holdings valuation inputs.

## Impact

Future M1b/M1d implementation adds account records, observation storage, valuation projections, chart view data, and interaction with Holdings and Currencies. This change updates OpenSpec and project documentation only. Planned tests use synthetic balances, dates, prices, and rates; no live quote provider is required.
