# Design: add-data-exchange

## Context

Data exchange covers three local file flows: strict prepared XLSX/CSV transaction import, human-readable XLSX export, and the Phase 5 PNG encoder for Dashboard's share preview. The app's default boundary is encrypted profiles; all exports leave that boundary and must warn clearly. The R5.1 preview defines what the user sees, not a spreadsheet parser or image security model. No M1 code, export library, PNG encoder, or executed test exists.

## Goals and Non-Goals

**Goals:**

- Define exact import scope, template conventions, validation/duplicate rules, preview, cancellation, and atomic commit.
- Keep imports inside owning-capability contracts and safe from arbitrary workbook content and resource abuse.
- Define readable XLSX export data, secret exclusions, formula safety, and plaintext warning.
- Define a narrow allowlisted PNG share encoder that matches Dashboard's preview without screenshots, uploads, or hidden data.

**Non-Goals:**

- No universal workbook mapping, ODS import, parser inference, macros, formulas, external links, bank adapters, OCR, or server conversion.
- No silent creation of categories, accounts, plans, or conversions without existing owning rules.
- No upload, public sharing, payment, automatic posting, or automatic app launch of exported files.
- No calculation duplication: owners provide values and labels; data-exchange formats or validates files.
- No M1 implementation or library selection during this phase.

## Decisions

### Import contract

- **Prepared v1 formats (engineering defaults)**: XLSX with a single prepared transaction sheet named `Transactions`, or UTF-8 CSV with a header row and comma separator. Dates use ISO `YYYY-MM-DD`; amounts use a decimal point and positive magnitude; optional treats text as UTF-8; the v1 header names are `type,date,category,subcategory,amount,currency,account,comment`. Encoding, separator, date/decimal rules, and required columns are printed in the local sample/template. CSV quoting follows RFC-style quoting; XLSX parser handles only the prepared sheet and plain cell values.
- **Template generation**: Provide a downloadable local XLSX and CSV sample containing headers, a few synthetic rows, and rules. Templates are local resources/generated offline and never fetched from a server. Templates are not profile data and contain no secrets.
- **Resolution**: `type` must be income or expense. Category and subcategory resolve against active records for that type by documented name lookup, rejecting zero or ambiguous matches and archived choices; optional account resolves against active account names and rejects ambiguous or unknown values when supplied. Blank/omitted optional columns use Statement defaults (including display currency for blank currency) only where direct entry would. Unknown currencies, missing required values, negative/zero/non-finite amounts, invalid dates, or mismatched category types are row errors. No category/account/plan is auto-created.
- **Ownership**: Data-exchange parses files, normalizes candidate rows, coordinates preview UI, duplicate flags, warnings, and export/report errors. Statement owns row validation and atomic insertion; Currencies owns conversion previews/pending facts; Categories and Accounts own reference resolution; Planning owns closed-month warning content and acknowledgement. Account links never change balances.
- **Preview and commit pipeline**: `read local file -> bounded parse -> candidate DTO rows -> validation per row via owners -> duplicate comparison -> preview totals/errors/closed-month names -> explicit confirm -> atomic Statement mutation -> result summary`. Every row is validated before commit; no partial import. If a batch would touch a closed month, one confirmation names all affected closed months. Cancel or write failure leaves all profile state and existing files unchanged.
- **Duplicate policy**: Possible duplicates are flagged when a candidate matches an existing Statement row or an earlier candidate in the batch on normalized type, full date, category/subcategory stable IDs, exact normalized original amount and currency, optional account ID, and normalized trimmed comment. This is a flag, not proof; exact repeated transactions are allowed after explicit per-row keep confirmation. Re-import defaults to skip/flag flagged duplicates so totals are never silently doubled. Matching normalized comment case and surrounding whitespace is an engineering default to review during implementation.
- **Safety limits**: Enforce documented file size, row count, column count, string length, and archive expansion limits before building the preview. Reject encrypted/malformed/oversize workbooks early; never execute formulas, macros, links, or external references. Treat all text as inert data. CSV parsing rejects invalid UTF-8 (with optional BOM support) and malformed quoting. Import is local and performs no network requests.
- **No hidden inference**: Other sheets, extra columns, formula cells, or alternate decimal/date formats are rejected or ignored only where the documented template explicitly permits; they are not inferred. Users prepare data. ODS, bank files, arbitrary mappings, and merged-cell layouts are out of scope.

### XLSX export contract

- **Workbook content (engineering default)**: Human-readable sheets covering at least `Statement`, `Actuals and Plans`, `Dated Account Values`, `Currency Context`, and `Summary`, with locale-aware headers and profile-neutral metadata limited to profile display name when intended. Values come from Statement, Planning, Accounts, Gains/Holdings valuation, Currencies, and Budget Summary owners; data-exchange does not compute new financial aggregates. Unavailable/incomplete values are marked empty/status-labeled, never zero-filled.
- **Safety and privacy**: The XLSX writer uses plain data cells, no macros, no external links, and neutralizes formula-like leading text (for example by explicit text typing or a leading apostrophe convention documented in the file) so spreadsheet apps cannot execute comments or labels. Export excludes keys, AI credentials, private configuration, raw profile files, backup locations, logs, and unrelated files. Export warning appears before local save; the file is plaintext and outside encrypted protection.
- **Local save**: Explicit destination, cancel, overwrite confirmation, and actionable failure reporting. Write to a temporary local file within the destination workflow and verify before replacing an existing file; failed or cancelled saves leave prior files intact. No upload or auto-opening.

### PNG share contract

- **Ownership split**: `dashboard` owns the share button, period/metric options, preview rendering, owner-projection consumption, completeness/gap labels, unencrypted/derived-disclosure warning, and clearing preview on logout/profile switch. `data-exchange` owns the validated allowlisted snapshot contract, image dimensions/typography, PNG encoding, metadata stripping, and local save. The preview and encoder consume the same snapshot object so the saved image cannot diverge from the previewed choices.
- **Snapshot allowlist (engineering default)**: Period labels/start/end, display currency, selected metric identifiers (`income`, `expenses`, `closing balance`, `capital change`, `actual delta`, optional cumulative-delta chart), per-metric status (`available`, `unavailable`, `incomplete`, `not_selected`) and exact owner-supplied display values/labels, plus optional gap/note text approved by Dashboard. No account IDs, transaction rows, categories unless explicitly part of an approved metric label, profile name, file path, AI context, token, or arbitrary rich HTML.
- **Rendering**: Draw a separate dedicated export surface from the snapshot (vector/canvas rasterization or equivalent local renderer) using embedded/local fonts; never screenshot the app desktop/window. Metric options and labels are explicitly selected; unavailable metrics are omitted or clearly marked, never rendered as zero. Suggested default periods and 1080px square are defaults, not fixed policy; dimensions remain bounded and documented.
- **Metadata and privacy**: Strip PNG text chunks, EXIF/comments, hidden layers, private paths, and profile identifiers; emit only essential image data plus safe fixed format metadata if required. The image is unencrypted and derived data disclosure applies because a chart or metric pattern can reveal cash-flow behavior even with hidden totals. No auto-post, network upload, public link, tracking, or external message. Save requires explicit local action; cancel/write failure preserves prior files and preview state.
- **Disabled state**: No selected metrics or all-unavailable requires disabling export with an explanation; no empty or zero-filled PNG is generated.

## Ownership Boundaries

| Capability | Owns | Does not own |
|---|---|---|
| `data-exchange` | File/template parsing, candidate validation orchestration, duplicate flags, XLSX workbook writing, PNG encoding/metadata stripping, local save outcomes, warnings for unencrypted exports | Statement row facts, conversions, category/account records, share preview choices, PNG metric calculations, desktop screenshots |
| `statement` | Row validation, atomic insertion, conversion facts, duplicate comparison data, account-reference independence | File parsing, preview layout, XLSX/PNG writing |
| `currencies` | Conversion previews, pending/incomplete status, aggregate rounding | Import templates or file formats |
| `planning` | Closed-month status and warning copy/confirmation rule | Import preview rows or file save |
| `dashboard` | Share control, period/metric selection, preview content, owner metrics/gaps, preview clearing | PNG encoding, file writing, screenshots |
| `budget-summary` / `accounts` | Underlying share metrics and completeness | Export layout or rendering |

## Data Flow

```text
Import:
  local file -> bounded parser -> candidate rows -> owner validation
             -> duplicate comparison -> preview (rows/errors/duplicates/warnings)
             -> cancel (no mutation) OR confirm -> atomic Statement batch
             -> import result summary

XLSX export:
  explicit request -> warning -> owner data snapshots -> workbook writer
                   -> local destination -> verify -> replace/keep previous -> result

PNG share:
  Dashboard share snapshot -> allowlist/schema validation -> dedicated renderer
                           -> PNG encoder + metadata strip -> local destination
                           -> written file matches preview choices/values
```

All operations are bound to the active profile session. A profile switch/logout cancels preview/save work and rejects late completion; no previous-profile preview or file result appears in another profile.

## Error Paths and Edge Cases

- Malformed CSV quoting, invalid UTF-8, missing/duplicate headers, wrong sheet/platform, formula cells, oversize archive, row/column overflow: reject before mutation with row/file context; previous profile data remains.
- Ambiguous or archived category/account, unknown currency, invalid date/amount, mismatched type, missing required field: row error prevents whole import commit.
- Duplicate flags: shown per row, default safe skip; user must explicitly keep duplicates; no silent double total.
- Closed-month imports: one warning names all affected closed months; cancel writes nothing; confirm applies only preview rows.
- Write failure during import or export: report whether persistence occurred; import keeps no partial batch; export preserves previous file where possible and never claims success.
- Cancelled export/preview save: no file, no state change.
- Missing conversion or owner data in export/share: status/empty/omitted in preview and image, never zero; closing capital is not inferred from cash flow.
- Hidden support: share control and PNG export remain available independently.
- Profile switch while preview open: clear preview and reject late save/encoding result.

## Open Decisions and Review Items

- **OQ-004 calendar/time zone**: Import date interpretation uses full calendar dates and documented ISO format; close-boundary rules remain with Planning/Profiles.
- **OQ-003 locales**: Export labels/localized formatting use the active profile locale (Russian/English at launch); spreadsheet locale compatibility is a documented template issue.
- **Library selection**: XLSX/CSV and PNG libraries are deferred candidates in `tech-stack.md`; evaluate maintenance, license, security, bundle impact, and local-only behavior before implementation. No library is installed at B0.
- **Exact file/resource limits and duplicate normalization**: Engineering defaults to refine with synthetic workload tests; not owner policy.
- **Share defaults**: Example periods and 1080px square are suggested defaults; final selectable options require review, not fixed assumptions from R5.1.
- **OQ-015 support destinations**: Independent of share export; unresolved URLs must not block sharing.
- **No remote processing**: No upload or server fallback is permitted even if a parser library offers one.

## Alternatives Considered

- Universal spreadsheet importer/mapping UI: rejected by Q13 and huge ambiguity/security surface.
- Screenshot the Home preview for sharing: rejected; would capture unrelated UI/data and violate allowlist/minimal disclosure.
- Encode share statistics into filename or hidden PNG metadata: rejected; leaks derived data.
- Auto-open XLSX/PNG after save or auto-post: rejected; local explicit save only.
- Client-side upload service for conversion: rejected; conflicts with offline/local-first profile boundary.

## Testing Strategy (Planned)

- Import fixtures (synthetic): valid XLSX/CSV templates, CSV quoting/BOM/UTF-8, ISO dates/decimals, optional fields, ambiguous/archived references, malformed rows, formula-like comments, oversize limits, and duplicate/re-import cases.
- Owner integration tests: validation failures, closed-month warning batching, atomic write failure, account independence, pending conversions, and profile-switch late results.
- Export tests: required sheets, exact owner values, missing/zero distinction, secret/AI/config exclusion, formula neutralization, Unicode/long strings, cancel/overwrite/write failure, and plaintext warning.
- Share tests: preview/snapshot equality, options/period/gaps, unavailable metrics, long/negative/foreign-currency values, PNG metadata/text-chunk inspection, no desktop capture, disabled export, hidden-support availability, local save outcomes, and screen-reader/keyboard access for the preview.
- No live provider or network service is used in tests; all files are synthetic and local.
