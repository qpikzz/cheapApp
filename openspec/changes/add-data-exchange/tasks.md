# Tasks: add-data-exchange

All tasks are planned M1d work and remain unchecked. No import parser, export writer, PNG encoder, UI, or M1 test exists during this Phase 5 documentation pass.

## 1. Prepared import scope and templates

- [ ] 1.1 Define documented v1 XLSX sheet and CSV headers/conventions and provide local downloadable template/sample resources; verify exact columns, offline availability, and synthetic examples only.
- [ ] 1.2 Implement strict parser boundaries for prepared XLSX and UTF-8 CSV only; verify arbitrary workbooks, ODS, macros, formulas, external links, bad encoding, and oversize inputs are rejected before mutation.
- [ ] 1.3 Implement row normalization and resolution through Categories, Accounts, Currencies, and Statement rules; verify ambiguous/unknown/archived references, invalid dates/amounts/types, and no silent record creation.
- [ ] 1.4 Verify all import operations are local and send no file content or financial data over the network.

## 2. Validation, preview, duplicates, and commit

- [ ] 2.1 Implement preview with normalized rows, row-level errors, possible duplicates, totals, and one closed-month warning naming all affected months; verify A20 malformed import and cancellation leave state unchanged.
- [ ] 2.2 Implement duplicate comparison and explicit per-row keep/skip handling; verify same-file re-import does not silently double totals while intentional repeats remain possible after confirmation.
- [ ] 2.3 Implement atomic confirmed Statement insertion through owning commands with closed-month confirmation and account-independence; verify write failure leaves no partial batch and reports outcome.
- [ ] 2.4 Verify profile switch/logout clears preview state and rejects late save results with no cross-profile mutation.

## 3. XLSX export and local saves

- [ ] 3.1 Implement human-readable XLSX sheets for Statement, actuals/plans, dated account values, currency context, and summary using owner-supplied values; verify sheets and missing/incomplete distinction without formula duplication.
- [ ] 3.2 Exclude passwords, keys, private configuration, AI credentials, and unrelated files; warn clearly before save that XLSX is unencrypted; verify A20 secret exclusion and warning.
- [ ] 3.3 Neutralize formula-like cell text and forbid macros/external links; verify Unicode, long labels, negative signs, formula-like comments, and cancel behavior.
- [ ] 3.4 Implement explicit local destination, cancel, overwrite confirmation, and write-failure reporting for exports; verify cancel and failure preserve prior files and data.

## 4. PNG share encoding

- [ ] 4.1 Define the shared Dashboard/data-exchange allowlisted snapshot DTO for period, currency, selected metrics, statuses, labels/gaps, and optional cumulative chart; verify no raw rows/IDs/profile paths/AI context.
- [ ] 4.2 Implement a dedicated local renderer/PNG encoder that matches the preview exactly and accepts suggested default periods/1080px size without hard-coding them; verify option/value/label parity and disabled empty-content export.
- [ ] 4.3 Strip PNG text/metadata and prohibit desktop screenshots, uploads, hidden text, identifiers, private paths, AI data, and raw transactions; verify image inspection covers these exclusions.
- [ ] 4.4 Implement explicit local PNG save, cancel/overwrite/failure handling, and hidden-support independence; verify share remains available without support and no network action occurs.

## 5. Verification and review

- [ ] 5.1 Add synthetic parser, validation, duplicate, closed-month, atomic-failure, export-safety, Unicode, share-snapshot, metadata, and save-outcome tests; verify all planned scenarios locally with no live providers.
- [ ] 5.2 Reconcile Dashboard preview contract and support-hidden geometry in integration tests; verify preview, encoded PNG, and disabled-state behavior.
- [ ] 5.3 Update traceability, architecture, security, design-system, memory, and command documentation with actual evidence only; do not mark planned tests as run.
- [ ] 5.4 Run strict OpenSpec validation after implementation documentation updates and stop for human review before any Git action, staging, commit, push, or archive.
