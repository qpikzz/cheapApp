# Tasks: add-currencies

All tasks are planned M1b work and remain unchecked. No currency code or M1 tests exist during Phase 5 documentation reconciliation.

## 1. Currency roles and catalog

- [ ] 1.1 Define the ten supported fiat codes and metadata for base, display, and native currency roles; reject unsupported codes, reject base-currency changes, and verify all ten codes are selectable for display.
- [ ] 1.2 Implement reversible display selection affecting views and new-entry defaults only; verify A12 base-to-display-to-base leaves original amounts, native currencies, and stored facts unchanged.
- [ ] 1.3 Verify profile-scoped display currency and native currency fields remain isolated across profile switches and storage reopens.
- [ ] 1.4 Verify the shell header and Settings display-currency controls share the single profile-scoped preference: changing either immediately updates the other and displayed/new-entry contexts, no duplicate selection is stored, profile switch shows the destination value, and base currency and stored facts remain unchanged.

## 2. Rate facts, formula, and normalization

- [ ] 2.1 Define dated rate facts with source, effective date, published nominal/value/direction, normalized per-unit RUB rate, retrieval metadata, and manual/cached flags; preserve source precision without pre-rounding.
- [ ] 2.2 Implement exact `A * S / T` conversion with RUB rate 1 and same-currency bypass; verify 100 USD at 90 RUB/USD yields 9,000 RUB and cross-currency conversions use both normalized per-unit rates.
- [ ] 2.3 Normalize published Bank of Russia nominals and directions; verify a synthetic 100-unit nominal rate normalizes exactly to per-one-unit RUB rate and inverse-direction inputs are handled without misreading.
- [ ] 2.4 Reject malformed, zero, negative, missing-date, or unknown-direction rate facts/manual inputs while preserving user input and leaving existing facts unchanged.

## 3. Manual overrides, cache, and offline behavior

- [ ] 3.1 Implement manual rate overrides with effective date, nominal/direction, source, and optional note; verify overrides persist for the conversion/object and survive provider refresh and display round-trip.
- [ ] 3.2 Verify A12: offline manually rated transaction retains manual rate and effective date when recorded and after display currency changes.
- [ ] 3.3 Implement offline lookup of latest cached official rate no later than requested date, displaying effective date and age; verify cached selection is recorded as cached, future dates are excluded, and manual entry remains available.
- [ ] 3.4 Verify invalid supplied rate input is rejected before save while a valid saved entry lacking a usable rate stays visibly pending/incomplete and excludes unresolved values from complete totals without zero or invented rate.
- [ ] 3.5 Verify resolving a pending valid row with an explicit valid rate updates its stored conversion facts once and refreshes affected Statement, Planning, Budget Summary, and Dashboard projections once without duplicate rows or account mutation; RUB 10,000 income plus pending USD 100 expense must not present RUB 10,000 as final surplus, and RUB 90 per USD yields RUB 9,000 expense and RUB 1,000 actual delta.
- [ ] 3.6 Verify Market data boundary sends only currency codes/dates, not amounts/holdings/statement rows/filenames/credentials; disabled network/provider leaves manual/cache conversion and other features usable.

## 4. Precision and rounding

- [ ] 4.1 Implement exact decimal/rational checked arithmetic and versioned `currency-policy-v1` metadata with no binary floating-point in authoritative money/rate paths; test very large values and overflow rejection.
- [ ] 4.2 Implement minor units JPY 0 and all other supported codes 2, preserve source rate precision, carry at least 12 fractional digits or exact rational intermediates, and round only the final target amount half away from zero.
- [ ] 4.3 Verify documented examples: 1 USD at 90.125 RUB/USD rounds once to 90.13 RUB; 1 USD at 150.75 JPY/USD rounds once to 151 JPY; rates and quantities are not pre-rounded.
- [ ] 4.4 Verify saved conversion facts record policy version, policy changes do not rewrite frozen Statement/Plan base equivalents, and no calculation converts an already rounded display value; verify `currency-policy-v1` is documented and tested as an engineering default, not an owner decision.
- [ ] 4.5 Verify aggregate rounding from exact amounts: two USD 1 expenses at RUB 90.125 each display RUB 90.13 per row but combined RUB expense is RUB 180.25, not RUB 180.26; RUB 200 income yields RUB 19.75 distributable surplus agreed by Statement, Planning, Budget Summary, and Dashboard with the one-kopeck row-sum difference visibly explained, and deterministic remainder allocation sums to that surplus.

## 5. Cross-capability integration and review

- [ ] 5.1 Integrate Statement preview/facts, Accounts valuation-date conversion/foreign-cash preview, Holdings quote conversion, and Planning selected-currency actual comparison/base freeze/copy refresh using shared Currencies commands.
- [ ] 5.2 Verify A11: RUB 9,000 historical expense remains, USD 1,000 account revalues to RUB 95,000 at 95, and the RUB 5,000 change is absent from income; verify missing conversions mark affected totals incomplete.
- [ ] 5.3 Verify plan copy retains native values, refreshes base equivalents at copy save-time rate, preserves original frozen base equivalent, and inherits allocation shares independently; use synthetic fixtures only.
- [ ] 5.4 Test calendar/year/leap-day rate lookup, missing/corrupt facts, and profile-switch cancellation for pending conversions/provider requests.
- [ ] 5.5 Update traceability, roadmap, memory, and project documentation with actual implementation and test evidence when work begins; do not mark planned scenarios as executed.
- [ ] 5.6 Run strict OpenSpec validation for this change and rerun global validation after edits.
- [ ] 5.7 Stop for human review before implementation, staging, committing, pushing, or archiving.
