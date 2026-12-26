# Proposal: add-accounts

## Why

A spreadsheet keeps account balances as separate observations, but it is easy to confuse a cash balance with a statement total or to double-count credit debt. CheapApp needs five account types with dated manual observations, credit-only negative balances, independent holdings accounts, and transparent historical valuations. Owner decision Q08 requires subtracting actual credit debt once and excluding unused credit limits.

## What Changes

- Add debit, savings (including deposits), brokerage, crypto, and credit accounts with stable IDs and one native currency each.
- Support manual balance observations for debit, savings, and credit accounts with date selection, backdating, same-day replacement, and at most one observation per account per calendar day.
- Derive account value on date D from the latest observation on or before D, treat balances before the first observation as unknown, and recompute affected periods through the next actual observation without synthetic dates or statement rows.
- Enforce credit-only negative balances, subtract actual credit debt once from net worth, and exclude unused limits from value and allocation.
- Require brokerage and crypto holding accounts to derive value from dated asset quantities owned by Holdings rather than a manually entered portfolio total; known zero quantity contributes exactly zero without a quote or FX, unknown quantity stays unknown, and only positive quantity requires valid price and conversion, with incomplete positions never making unrelated accounts unusable.
- Add total/per-account values, type icons, shares, allocation pie, switchable time series, and selectable-period absolute and percentage changes with explicit incomplete and baseline handling.
- Present each account row with signed change, share, type icon, and editable display color that opens the account editor from the row; place the add-account action below the account list and charts below accounts; expose line and candlestick controls as accessible labeled glyphs with selected state conveyed by more than color and with no effect on account facts.
- Reconcile the R5.1 Accounts list/editor/chart-control presentation with Personalization themes and locale without changing observation, valuation, credit, or period-change semantics.
- Do not implement account code or tests during this Phase 5 documentation update.

## Capabilities

### New Capabilities

- `accounts`: Account types, manual dated cash observations, observation derivation and recomputation, credit rules, net worth, account valuations, the R5.1 account list/editor and accessible chart controls, charts, and historical changes.

## Non-Goals

- No posting from Statement rows, automatic transfers, or balance changes inferred from spending.
- No synthetic observations for missing dates, no fabricated intraday prices, and no automatic account balances from Holdings trades.
- No trade ledger, cost basis, tax, or realized-return accounting; Holdings owns positions and price normalization.
- No credit scoring, available-credit management, or credit-limit contribution to net worth.
- No reserve coverage calculation or budget recommendation ownership; `add-budget-summary` owns those calculations.
- No account-color semantics in valuation, share, or sign calculations, and no identity or sign conveyed by color or chart glyph alone.

## Dependencies

- Owner decision Q08 and acceptance examples A01-A03, A11, A13, and A21; R5.1 Accounts list/editor and chart-control requirements.
- `add-currencies` for dated valuation conversion, precision, and unavailable-rate handling.
- `add-holdings` for dated quantities, price normalization, holdings valuation inputs, and the R5.1 equity position-value weighting contribution.
- `add-statement` for optional account links that never mutate balances and new-account destination handling.
- `add-profile-storage` and `add-profiles` for encrypted persistence and profile isolation.
- `add-planning`, `add-budget-summary`, and `add-dashboard` consume account values and incomplete flags without duplicating valuation rules; `add-personalization` supplies locale, theme tokens, accessible focus, and fixed shell context.
- Open decision OQ-004 calendar and time-zone policy; OQ-011 bond convention affects Holdings valuation inputs.

## Impact

Future M1b/M1d implementation adds account records, observation storage, valuation projections, list/editor presentation, chart view data and controls, and interaction with Holdings, Currencies, and Personalization. This change updates OpenSpec and project documentation only. Planned tests use synthetic balances, dates, prices, colors, and rates; no live quote provider is required.
