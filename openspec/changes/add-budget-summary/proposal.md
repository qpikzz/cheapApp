# Proposal: add-budget-summary

## Why

After recording real income and expenses, users need a clear view of actual monthly delta, planned delta for comparison, and suggested account top-ups that never move money automatically. They also need reserve coverage using individually chosen accounts and honest handling of deficits, zero expenses, incomplete data, and rounding remainders. Owner decisions Q02 and Q03 and examples A05, A06, and A10 define reserve selection, zero-expense wording, three-closed-month averaging, and recommendation behavior.

## What Changes

- Derive actual delta from complete actual income minus actual expenses and show planned delta from Planning as comparison only.
- Store editable monthly allocation shares by destination account, inherit shares from the previous month independently of copied plan amounts, require exactly 100% for a complete allocation while allowing incomplete drafts with final recommendations disabled, and enter newly created eligible destination accounts at 0% in current and later months without redistributing existing shares or changing their recommendations.
- Recommend `max(0, actual delta) * share / 100` per account, display zero top-ups on deficits or zero delta, and never transfer money, create postings, or alter account/statement history.
- Conserve minor units deterministically from the once-rounded distributable actual delta using floor and largest fractional remainder with stable account ID tie-breaking.
- Let users select reserve accounts individually and independently from total capital, compute primary coverage from selected-month expenses and secondary coverage from the average of three calendar months ending at the accepted selected-period anchor (DEC-014/IR-002: selected month if closed, otherwise the most recent closed month before it), display "No expenses" for confirmed zero denominators, and handle less history or untracked months explicitly.
- Supply share/recommended-amount pairs and completeness data for Planning's half-width allocation editor layout, with each percentage grouped beside its matching recommendation and adjacent Support placement never changing Summary arithmetic or values; Planning owns layout and Support owns banner eligibility/content.
- Exclude pending conversions from complete totals and final recommendations, refresh once when resolved, and reconcile aggregate values with Statement, Planning, and Dashboard.
- Reconcile R5.1 requirements, accepted selected-period-anchor wording, and presentation ownership with Planning, Support, Dashboard, and Personalization while preserving all earlier calculation and reserve rules.
- Do not implement UI, domain code, or tests during this Phase 5 documentation update.

## Capabilities

### New Capabilities

- `budget-summary`: Actual and planned deltas, monthly allocation shares, advisory account top-up recommendations, deterministic minor-unit allocation, reserve-account selection, primary and secondary reserve coverage, zero/incomplete denominators, and shared pending-conversion/rounding consumer contracts.

## Non-Goals

- No automatic transfers, account postings, balance changes, or reserve capital movement.
- No plan target editing, month closure, or actual row creation; Planning and Statement own those.
- No statement of investment income, debt repayment, or tax treatment for recommendations.
- No dashboard layout, market data, support eligibility/banners/payment URLs, share-square rendering, or implementation during this change; `add-support` owns support content and eligibility, `add-planning` owns allocation-editor layout, and `add-dashboard` owns Home presentation and share square.

## Dependencies

- Owner decisions Q02 and Q03; acceptance examples A05, A06, and A10; accepted selected-period anchor DEC-014/IR-002; R5.1 planning/allocation layout requirements.
- `add-planning` supplies plan targets, planned delta comparison, and the half-width allocation editor that displays Summary percentages and recommendations; `add-support` places only an eligible owned banner in its adjacent slot.
- `add-statement` for actual income and expense rows, dated conversion facts, and pending statuses.
- `add-accounts` for signed account values, stable IDs (including newly created eligible destination accounts), reserve-account selection, completeness flags, and the guarantee that reading values never mutates accounts; coverage consumes reserve and expense completeness separately.
- `add-currencies` for dated conversions, aggregate rounding boundary, precision, and pending/resolution semantics.
- `add-profile-storage` and `add-profiles` for encrypted persistence and profile isolation.
- `add-dashboard` displays Summary recommendations and reserve coverage while respecting completeness and owns the Home share square; `add-personalization` supplies localization, themes, accessible grouping, and fixed shell context without changing calculations.
- Open decisions OQ-004 calendar/time-zone details for coverage dates and OQ-009 provider coverage for optional rate fetches.

## Impact

Future M1c implementation adds monthly allocation-share records including new-account 0% entry, summary calculation projections, reserve selection preferences, coverage metrics with the accepted selected-period anchor, deterministic remainder allocation, and integration with Statement, Planning, Accounts, Currencies, Personalization, Support, and Dashboard. This change updates OpenSpec and project documentation only. Planned tests use synthetic amounts, shares, accounts, months, long localized labels, and dated rates without live providers, live support links, or fund transfers.
