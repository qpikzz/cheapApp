# Proposal: add-data-exchange

## Why

Users need a safe way to bring prepared spreadsheet data into CheapApp and take readable financial records out without weakening the encrypted-profile boundary. The master specification fixes strict XLSX/CSV import and XLSX export (Q13, Q14, A20). Phase 5 adds a compact local PNG statistics share that must never become a screenshot or upload path. Both file flows share local save, warning, and privacy rules but have different owners and formats.

## What Changes

- Define strict prepared XLSX and CSV import scope, documented v1 columns, local templates, and row-resolution rules without arbitrary workbook inference or silent creation of profile records.
- Define local validation, preview, row-level errors, duplicate detection, re-import safety, cancellation, closed-month confirmation, and atomic commit through owning capabilities.
- Define import safety limits for malformed, oversize, formula-like, macro, and external-link content.
- Define human-readable XLSX export sheets, current-profile data ownership, secret exclusions, formula neutralization, Unicode handling, and plaintext warnings.
- Define the shared local save workflow and error reporting for XLSX and PNG exports.
- Define the allowlisted local PNG encoder contract for the Dashboard-approved share preview, including metadata stripping and prohibition of desktop screenshots, uploads, hidden text, identifiers, private paths, AI context, and raw transaction detail.
- Do not implement parsers, export writers, PNG rendering, UI, or tests during this Phase 5 documentation change.

## Capabilities

### New Capabilities

- `data-exchange`: Strict prepared XLSX/CSV import, template and duplicate rules, human-readable XLSX export, and allowlisted local PNG share encoding.

## Non-Goals

- No universal spreadsheet mapping, arbitrary sheet/formula interpretation, ODS import, bank adapters, OCR, or cloud conversion.
- No network upload, public share link, auto-posting, social integration, or payment.
- No desktop screenshot capture and no hidden image payloads.
- No transfer, plan, or category creation from imports beyond validated Statement rows.
- No M1 code, export templates generated at runtime, or installed XLSX/PNG dependencies at B0.

## Dependencies

- Owner decisions Q13 and Q14; acceptance example A20; Phase 5 R5.1 share rules; master specification section 7.14.
- `add-statement`, `add-currencies`, `add-categories`, `add-accounts`, and `add-planning` for validation, row facts, duplicate context, and closed-month warnings.
- `add-budget-summary`, `add-accounts`, and `add-dashboard` for share metric selection, owner totals, gaps, labels, and preview lifecycle.
- `add-personalization` for localized export labels and theme-independent share typography.
- `add-profiles` and `add-profile-storage` for profile/session boundaries and local file safety.
- Open items OQ-004 (period dates), OQ-003 launch locales for localized export headings, and provider/library choices evaluated later.

## Impact

Future M1d work adds local XLSX/CSV import and XLSX export; PNG share encoding arrives with the Dashboard/share slice once the preview contract exists. Ownership stays with `dashboard` for what is shown and with `data-exchange` for encoding and local save. This documentation change updates OpenSpec, project documentation, traceability, and memory only; all tests remain planned.
