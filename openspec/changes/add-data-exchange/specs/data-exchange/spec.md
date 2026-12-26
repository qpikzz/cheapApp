# Spec Delta: data-exchange

## Purpose

Define CheapApp's strict prepared XLSX and CSV imports, template and row-resolution rules, safe preview and duplicate handling, atomic confirmed writes, human-readable XLSX export, and local PNG share-statistics encoding without network uploads or secret leakage.

## ADDED Requirements

### Requirement: Prepared XLSX and CSV import scope

Settings SHALL import only user-prepared XLSX or CSV transaction templates with the documented v1 columns. CSV files MUST use UTF-8 encoding and documented separator, date, and decimal conventions. CheapApp MUST NOT infer arbitrary workbooks or sheets, execute formulas or macros, follow external links, or accept ODS, binary bank exports, or unspecified layouts (Q13). Unsupported files MUST be rejected before any data changes.

#### Scenario: Prepared XLSX and CSV files are accepted

- **WHEN** the user selects a valid prepared XLSX workbook or UTF-8 CSV file with the documented v1 headers and conventions
- **THEN** data-exchange parses the expected sheet or CSV locally into preview rows using the documented column mapping

#### Scenario: Unsupported workbook or ODS layout is rejected

- **WHEN** the user selects an ODS file, an arbitrary workbook layout, a workbook with no matching prepared sheet, or a CSV with an unrecognized header structure
- **THEN** data-exchange rejects the file with an actionable message and creates no Statement rows, categories, accounts, or plans

### Requirement: Local templates, columns, and resolution rules

CheapApp SHALL provide a downloadable local XLSX or CSV sample documenting required `type,date,category,subcategory,amount,currency,account,comment` columns, optional fields, and defaults consistent with Statement. Categories, subcategories, accounts, and currencies MUST resolve by active profile records without ambiguous text guessing. Import MUST NOT silently create categories, accounts, or plans, and template retrieval MUST work offline.

#### Scenario: Template download documents exact v1 columns

- **WHEN** the user requests an import template while offline
- **THEN** CheapApp creates or saves a local sample containing the exact documented v1 headers and acceptable example conventions without contacting a network service

#### Scenario: Ambiguous category or account is rejected

- **WHEN** a row's category, subcategory, or optional account matches zero or multiple active profile records under the documented resolution rule
- **THEN** that row receives an actionable preview error and no category, account, or transaction is guessed, created, or saved

#### Scenario: Previews use the same row rules as direct entry

- **WHEN** an import row omits an optional account or comment or uses a currency different from display currency
- **THEN** defaults and conversion rules match Statement entry, while invalid types, dates, amounts, archived categories, or unsupported currencies are rejected

### Requirement: Import preview, validation, and atomic commit

Import SHALL parse locally, validate every row with Statement and owning-capability rules, and show a preview with normalized rows, row-level errors, possible duplicates, and totals before confirmation. Any invalid row MUST prevent committing the batch. Cancel MUST leave all profile data unchanged; confirmed valid imports MUST commit atomically or not at all, with a write failure reporting whether anything was saved and leaving no silent partial import.

#### Scenario: A20 malformed import and cancellation leave state unchanged

- **WHEN** a prepared file contains a malformed row, the user reviews the preview, and then cancels even after a separate valid file preview
- **THEN** the malformed row is identified before commit, no batch is applied, and cancellation leaves Statement rows, totals, accounts, categories, and plans unchanged

#### Scenario: Valid preview commits the whole accepted batch

- **WHEN** every preview row passes validation and the user confirms the import
- **THEN** CheapApp writes exactly the previewed Statement rows once with new stable IDs, applies any required closed-month confirmation, and refreshes affected totals without partial application

#### Scenario: Write failure reports the outcome without partial rows

- **WHEN** persisting a confirmed import batch fails after validation
- **THEN** no partial batch is visible, the error states that the import was not saved and how to proceed, and the previous profile data remains intact

### Requirement: Duplicate detection and re-import safety

Before commit, import MUST flag each row that matches an existing Statement row or an earlier row in the same batch on normalized transaction fields as a possible duplicate. Flagged rows MUST require an explicit per-row keep or skip choice, and re-importing the same file MUST NOT silently double totals. The rule MUST NOT suppress valid repeated transactions that the user explicitly confirms.

#### Scenario: Re-importing the same file flags duplicates

- **WHEN** the user imports a file successfully and immediately previews the same file again
- **THEN** every matching row is flagged as a possible duplicate, default behavior does not commit a second copy, and totals stay unchanged unless the user explicitly chooses to keep specific rows

#### Scenario: Intentional repeated transactions remain possible

- **WHEN** two rows share normalized fields in one file or profile and the user explicitly marks the duplicate flag as keep
- **THEN** both rows commit as distinct Statement rows and the preview clearly records the explicit confirmation

### Requirement: Import ownership, closed months, and side effects

Confirmed imports SHALL use Statement and Currencies validation, Planning closed-month warnings, and existing account-reference rules. They MUST NOT alter account balances, holding quantities, plans, allocation shares, or reserve selections. A batch affecting closed months MUST use one confirmation naming all affected months, and cancel or failure MUST apply nothing.

#### Scenario: Closed-month import requires one confirmation

- **WHEN** a valid import affects closed January and February
- **THEN** one preview confirmation names both months, cancel changes nothing, and confirm applies only the previewed rows and refreshes affected results while preserving account observations and copied plans

#### Scenario: Imported row references do not change account balances

- **WHEN** a valid imported expense references an existing account
- **THEN** Statement receives the row, expense totals rise, and the account balance and holding quantities remain unchanged

### Requirement: Import content and resource safety

Import parsers SHALL treat every cell and comment as untrusted data, reject or safely neutralize formula-like, macro, script, or external-link content without execution, and enforce bounded file size, row count, column count, and parsing limits. Import operations MUST remain local, send no file content or financial data to a network service, and report malformed or oversize files without corrupting existing data.

#### Scenario: Formula-like comment is stored as inert text

- **WHEN** an imported comment begins with a spreadsheet formula character such as `=`, `+`, `-`, or `@`
- **THEN** the Statement stores the readable literal text as data, no formula or link executes, and a later XLSX export safely neutralizes it

#### Scenario: Oversize or malformed archive is rejected early

- **WHEN** a selected file exceeds documented size, row, or parse limits or is not a valid XLSX or UTF-8 CSV file
- **THEN** data-exchange rejects it with a clear error before committing anything and without unbounded memory or CPU work

### Requirement: Human-readable XLSX export

Settings SHALL export the active profile's financial data to a human-readable XLSX workbook with sheets covering Statement, actuals and plans, dated account values, currency context, and summary (Q14). Export MUST consume owning-capability values without recalculating them, exclude passwords, keys, private configuration, AI credentials, and unrelated files, and warn clearly before saving that the workbook is unencrypted and leaves profile protection.

#### Scenario: A20 export warns plaintext and excludes secrets

- **WHEN** the user confirms an XLSX export for a profile containing financial records, settings, AI configuration, and credentials
- **THEN** CheapApp warns that the file is unencrypted, the workbook contains the intended financial sheets and currency context, and no password, API key, private configuration, or AI credential is included

#### Scenario: Workbook sheets match owned financial data

- **WHEN** the user exports a profile with Statement rows, plans, dated account observations, and holdings valuations
- **THEN** the workbook provides readable sheets for those records, dated values, currency context, and summary from owning capabilities, with unavailable or incomplete values distinguished from zero

### Requirement: Export content safety and fidelity

XLSX export MUST treat cell text as data and neutralize formula-like leading content so spreadsheet applications do not execute it, MUST NOT include macros or external links, and MUST preserve Unicode, long labels, signs, and exact displayed amounts. Export save MUST offer cancel, overwrite confirmation, and actionable errors that state whether an existing file was preserved.

#### Scenario: Formula-like comment is neutralized on export

- **WHEN** a Statement comment starts with `=` or another spreadsheet formula prefix and the user exports XLSX
- **THEN** the exported cell displays the comment as literal text and cannot execute as a formula, macro, or external link

#### Scenario: Unicode and incomplete values remain honest

- **WHEN** exported data contains Cyrillic or other Unicode labels, long comments, negative values, and a pending conversion
- **THEN** labels and signs remain readable in the workbook, the pending value is not replaced with zero, and its incomplete status is represented

#### Scenario: Cancel or failed export preserves the previous file

- **WHEN** the user cancels an XLSX save or the write fails after overwrite confirmation
- **THEN** no partial workbook is presented as complete, any existing file remains unchanged on failure, and the error states what failed and whether data was saved

### Requirement: Local PNG share-statistics encoding

Data-exchange SHALL render the Dashboard-approved share snapshot to a local PNG image using only the allowlisted preview surface, selected periods, labels, and metric options. It MUST NOT screenshot the desktop, auto-post, upload, or include hidden text layers, metadata, identifiers, private paths, AI context, or raw transaction detail. Unavailable metrics MUST be omitted or marked unavailable, never replaced with zero. Preview and encoded export MUST match.

#### Scenario: Share PNG matches the approved preview

- **WHEN** the user opens a valid share preview, chooses its period and metric options, and saves the PNG
- **THEN** the generated image uses the same snapshot values, labels, currency, period, gaps, and metric choices shown in the preview, and cannot exceed the allowlisted fields

#### Scenario: PNG omits private metadata and raw records

- **WHEN** a generated share PNG is inspected for embedded text, file metadata, paths, AI context, and raw transactions
- **THEN** it contains only rendered allowlisted image content plus safe basic image metadata, with no hidden text layer, profile identifier, private path, credential, AI conversation, or raw Statement row

#### Scenario: Missing conversion or gap is not zero in a share image

- **WHEN** a selected share metric depends on a pending conversion or missing historical observation
- **THEN** the preview and PNG omit that metric or label it unavailable with the applicable gap, and neither substitutes zero or infers closing capital

### Requirement: Local export save outcomes

Both XLSX and PNG exports SHALL require an explicit local destination, show the unencrypted or derived-disclosure warning before writing, and support cancel, overwrite confirmation, and actionable write failures. Export MUST NOT upload or publish automatically, and a cancelled or failed save MUST leave financial data, preview state, and any prior file consistent.

#### Scenario: Cancel leaves no export and no data change

- **WHEN** the user opens either export flow and cancels before saving
- **THEN** no new file is written, no existing file is overwritten, financial data and the visible preview remain unchanged

#### Scenario: Overwrite confirmation and write failure are explicit

- **WHEN** the chosen destination already exists and the user confirms replacement, then the write fails
- **THEN** CheapApp reports that the export was not saved and whether the previous file remains, without altering profile data or starting an upload

#### Scenario: Share export remains unavailable without selected content

- **WHEN** the share preview has no selected metrics or cannot be built because all required data is unavailable
- **THEN** PNG export is disabled with an explanation and no empty, zero-filled, or fabricated image is written
