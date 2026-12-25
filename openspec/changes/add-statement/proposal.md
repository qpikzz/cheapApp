# Proposal: add-statement

## Why

The legacy Statement sheet was fast to type into but relied on copied formulas, month-name text, and manually synchronized totals. CheapApp needs a dense keyboard-first statement table with stable category references, independent manual account balances, visible dated currency facts, and safe row actions. Owner decision Q09 rejects recurring entries and automated drafts, while A01 and A04 require account independence and separate refund income rows.

## What Changes

- Add a dense desktop Statement table for income and expense rows with full calendar dates, category and subcategory IDs, positive original amounts, currency, optional account reference, and comments containing user tags.
- Add Tab advancement to the next empty editable cell and Enter validation/commit that starts a new row, with spare blank grid cells that never create transactions.
- Add create, edit, delete, duplicate, undo, search, filters, sorting, single-month and arbitrary-period views while preserving focus and row-level errors.
- Keep linked Statement rows independent from account balance observations and keep refunds as separate income rows on their dates.
- Show and persist currency conversion preview facts and exclude unresolved conversions from complete totals without inventing rates or zeros.
- Exclude transfers, recurring entries, automatic drafts, receipt photos, and split editors.
- Do not implement UI, domain code, or tests during this Phase 3 documentation change.

## Capabilities

### New Capabilities

- `statement`: Keyboard-oriented income and expense row entry, validation, row lifecycle, search and filtering, account-reference independence, refund semantics, stored currency facts, and no automatic entry generation.

## Non-Goals

- No separate transfer type, internal transfers, automatic drafts, scheduled recurring entries, receipt photos, or split editor.
- No posting Statement rows to account balances or creating account observations.
- No duplicate currency conversion or category-tree ownership; `currencies` and `categories` own those rules.
- No plan comparison calculations, allocation, or dashboard presentation in this capability.

## Dependencies

- Owner decision Q09 and acceptance examples A01, A04, A11, and A12.
- `add-categories` for stable IDs, dependent choices, and archived-item resolution.
- `add-currencies` for preview, dated conversion facts, pending/incomplete handling, and precision.
- `add-accounts` for stable account references and observation independence.
- `add-profile-storage` and `add-profiles` for encrypted persistence and session isolation.
- Future `add-planning` consumes actual rows by date and category; future `add-ai-assistant` and `add-data-exchange` must reuse statement validation and preview paths.
- Open decision OQ-012 edit and undo limits; OQ-004 calendar policy for date handling.

## Impact

Future M1b implementation adds statement records, command validation, dense table interaction, search indexes, and undo state. This change updates documentation only. Planned tests use synthetic rows only and do not require live currency providers because manual rates and fixture rates cover offline behavior.
