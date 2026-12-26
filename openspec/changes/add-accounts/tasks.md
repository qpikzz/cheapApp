# Tasks: add-accounts

All tasks are planned M1b/M1d work and remain unchecked. No account code or M1 tests exist during Phase 5 documentation reconciliation.

## 1. Account model and credit rules

- [ ] 1.1 Define account records for debit, savings, brokerage, crypto, and credit with stable ID, editable name, immutable type, one native currency, and optional presentation-only display color; add validation tests for all five types and required fields.
- [ ] 1.2 Reject negative observations for debit and savings while allowing credit balances to be negative; verify debit, savings, and credit rules with unit tests.
- [ ] 1.3 Keep credit limit metadata out of value, net-worth, and allocation math; verify A13 with assets 100,000, debt 12,000, and limit 80,000 producing net worth 88,000 with no double subtraction.
- [ ] 1.4 Confirm unsupported account deletion behavior is reviewed and referenced accounts cannot be hard-deleted through any command path.

## 2. Dated monetary observations

- [ ] 2.1 Implement observation upsert keyed by account ID and calendar date; verify at most one observation per day and same-day replacement with A02 (100,000 to 10,000 yields one 10,000 observation and no artificial loss or next-day row).
- [ ] 2.2 Implement latest-on-or-before lookup, unknown-before-first-observation state, and no synthetic missing dates; verify before-first lookup is incomplete rather than zero.
- [ ] 2.3 Implement recomputation from a changed/backdated observation through the next actual observation only; verify A03 (day 1 = 10, day 5 = 40, inserted day 3 = 20 yields day 2 = 10, day 4 = 20, day 5 = 40 and no inferred statement entries).
- [ ] 2.4 Verify adding or editing observations never creates or changes Statement rows or income/expense totals.

## 3. Valuation, net worth, and holdings boundary

- [ ] 3.1 Integrate Currencies dated conversion for monetary balances and Holdings valuations on date D; verify valuation-date revaluation updates capital values without creating income.
- [ ] 3.2 Verify A11: a USD 1,000 account revaluing at RUB 95 becomes RUB 95,000 while the historical RUB 9,000 expense stays in Statement and the RUB 5,000 change is absent from income.
- [ ] 3.3 Reject manual portfolio-total input for brokerage/crypto accounts and derive their value through Holdings quantities and prices; verify no manual total field or hidden fallback exists.
- [ ] 3.4 Propagate missing/stale/unsupported inputs for positive holdings and missing currency rates as incomplete account/total markers without zero substitution, while known zero quantity contributes exactly zero without a quote or FX and a closed position alone stays complete; verify A21 leaves other features and unrelated complete accounts usable, and verify unknown quantity stays unknown.
- [ ] 3.5 Keep optional Statement account links non-mutating and verify A01: a linked 500 expense leaves the manual 10,000 observation unchanged.
- [ ] 3.6 Verify shared valuation completeness order on holding accounts: unknown quantity before first observation remains unknown; known zero quantity contributes exactly zero without price or FX and a closed position alone does not make capital incomplete; a 0.5-unit position with usable price, a dated zero observation with no quote, and a reopened position with no quote preserve earlier valuations and mark only the reopening incomplete without blocking unrelated accounts.

## 4. Charts, shares, and period changes

- [ ] 4.1 Produce total/per-account values, type icons, positive-asset share, labeled allocation pie, and switchable total/account time series with line chart default; verify debt appears separately from positive asset slices.
- [ ] 4.2 Gate candlestick display on enough genuine dated observations for chronological open/high/low/close and verify no fabricated intraday or synthetic OHLC values appear.
- [ ] 4.3 Implement week/month/year absolute and percentage change using on-or-before period-start baselines; verify 100 to 110 yields +10 and +10% and zero/negative/misleading baselines show unavailable percentages.
- [ ] 4.4 Verify missing rates, incomplete holdings, and unknown first-observation dates mark affected charts/totals incomplete instead of plotting zero.
- [ ] 4.5 Implement R5.1 account rows with type icon, signed change, share, and editable display color opening that account's editor; place the add-account action below the account list and charts below accounts; verify color edits change no observation, native currency, or valuation.
- [ ] 4.6 Implement accessible line/candlestick view controls with localized labels and glyphs and selected state conveyed beyond color; verify switching views leaves facts unchanged, identity/sign never rely on color or glyph alone, and controls work at keyboard, zoom, and reduced-motion settings.

## 5. Cross-capability and review

- [ ] 5.1 Add synthetic integration tests with Categories/Statement/Currencies/Holdings/Personalization fixtures and Planning/Summary/Dashboard consumers using account IDs, display colors, and completeness flags.
- [ ] 5.2 Test profile-switch cancellation for pending observation saves and chart loads so late responses cannot mutate another profile.
- [ ] 5.3 Update traceability, roadmap, memory, and project documentation with actual implementation and test evidence when work begins; do not mark planned scenarios as executed.
- [ ] 5.4 Run strict OpenSpec validation for this change and rerun global validation after edits.
- [ ] 5.5 Stop for human review before implementation, staging, committing, pushing, or archiving.
