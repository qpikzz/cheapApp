# Proposal: add-statement

## Why

The legacy Statement sheet was fast to type into but relied on copied formulas, month-name text, and manually synchronized totals. CheapApp needs a dense keyboard-first statement table with stable category references, independent manual account balances, visible dated currency facts, and safe row actions. Owner decision Q09 rejects recurring entries and automated drafts, while A01 and A04 require account independence and separate refund income rows.

## What Changes

- Add a dense desktop Statement table for income and expense rows with full calendar dates, category and subcategory IDs, positive original amounts, currency, optional account reference, and comments containing user tags.
- Add Tab advancement to the next empty editable cell and Enter validation/commit that starts a new row, with spare blank grid cells that never create transactions.
- Offer Income and Expense immediately when a blank type cell receives focus, start category, subcategory, and comment matching at two trimmed characters, and hide suggestions again at one character, on Escape, or on blur with composition-safe, case-aware, deduplicated bounded results.
- Preserve direct entry, paste, Shift+Tab, Enter, and Ctrl or Shift range selection; accept a visibly highlighted suggestion with Tab without autofilling any other cell; and return focus to the invoking cell after draft duplication.
- Use only the active profile's previously saved comments for comment history, excluding unsaved drafts and the current row's own comment, with no network service or cross-profile history.
- Add create (including missed transactions), edit, delete, duplicate, date move, undo, search, filters, sorting, single-month and arbitrary-period views while preserving focus and row-level errors.
- Keep linked Statement rows independent from account balance observations and keep refunds as separate income rows on their dates.
- Show and persist currency conversion preview facts and exclude unresolved conversions from complete totals without inventing rates or zeros.
- Warn before intentional row writes affecting closed months, check source and destination months on date moves, name all affected closed months in one batch confirmation, leave data unchanged on cancel, and apply only requested changes on confirm without changing account observations or copied plans.
- Exclude transfers, recurring entries, automatic drafts, receipt photos, and split editors.
- Reconcile the R5.1 Statement interaction requirements with category queries, localization, and accessibility while preserving all earlier row/account/currency/closed-month rules.
- Do not implement UI, domain code, or tests during this Phase 5 documentation update.

## Capabilities

### New Capabilities

- `statement`: Keyboard-oriented income and expense row entry, validation, immediate type choice, bounded suggestion and comment-history interactions, row lifecycle, search and filtering, account-reference independence, refund semantics, stored currency facts, and no automatic entry generation.

## Non-Goals

- No separate transfer type, internal transfers, automatic drafts, scheduled recurring entries, receipt photos, or split editor.
- No posting Statement rows to account balances or creating account observations.
- No duplicate currency conversion or category-tree ownership; `currencies` and `categories` own those rules; comment history is local saved-profile data, never a cloud service.
- No plan comparison calculations, allocation, or dashboard presentation in this capability.

## Dependencies

- Owner decision Q09 and acceptance examples A01, A04, A11, and A12; R5.1 Statement reference and selected-period/closed-month rules.
- `add-categories` for stable IDs, active option queries over large trees, dependent choices, and archived-item resolution.
- `add-currencies` for preview, dated conversion facts, pending/incomplete handling, and precision.
- `add-accounts` for stable account references and observation independence.
- `add-profile-storage` and `add-profiles` for encrypted persistence, per-profile comment history isolation, and session cleanup.
- `add-personalization` for Russian/English input, accessible names and keyboard hints, theme tokens, and the fixed shell; Statement must respect composition, case, and zoom.
- `add-planning` supplies closed-month status and warning semantics for intentional row writes affecting closed months; `add-ai-assistant` and `add-data-exchange` reuse statement validation, preview paths, and the closed-month batch confirmation contract without populating import/export behavior here.
- Open decision OQ-012 edit and undo limits; OQ-004 calendar policy for date handling.

## Impact

Future M1b implementation adds statement records, command validation, dense table interaction, immediate type choices, bounded suggestion/comment-history matching, search indexes, undo state, and the closed-month row-action warning integration. This change updates documentation only. Planned tests use synthetic rows, synthetic saved comments, and synthetic local category trees only and do not require live currency providers, cloud history, or real user data.
