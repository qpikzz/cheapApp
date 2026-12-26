# CheapApp security and privacy specification

This document states the threat model, portable file format direction, data lifecycle, backup rules, permissions, AI boundaries, import/export safety, release checks, and unresolved security decisions. It is documentation for planned M1 behavior; no M1 security feature (encryption, password auth, backups, storage, permissions) is implemented. M1a.1 adds only pure Rust domain/filesystem primitives with safe path/resource validation, and no network requests or real financial data exist.

## 1. Security principles

- **Local-first and user-controlled**: no mandatory server, hosted user account, telemetry, cloud sync, local HTTP backend, central API key, or third-party account registration for basic budgeting.
- **Encrypted at rest**: each profile is one portable encrypted file. Backups retain the profile's encrypted boundary; exports have explicit boundaries, and exported XLSX and Share PNG files are plaintext outside encrypted protection.
- **Least disclosure**: send only the minimum data needed for an explicit, user-initiated operation. Default AI permissions to minimal disclosure. Market providers never receive account quantities, balances, statement rows, filenames, or credentials. Share previews use an allowlist rather than screenshots; Support renders and opens reviewed destinations without financial/profile data.
- **No homemade cryptography**: use maintained, reviewed libraries and OS cryptographic randomness. Never persist plaintext keys, plaintext password, or a standalone password verifier.
- **Application-code enforcement**: permission checks occur in application code for every request; a system prompt alone cannot enforce permissions.
- **No silent writes**: AI proposals, imports, restores, and corrections require validation, preview where specified, and confirmation where required. Stale or unauthorized mutations are rejected without changing data.
- **Honest reporting**: do not claim security guarantees based solely on file extension, UI retry limits, or agent instructions without independent enforcement.

## 2. Threat model

| Threat / risk | Description | Required mitigation / limit |
|---|---|---|
| Offline password guessing | Copied profile files can be attacked offline | Strong password policy decision and measured Argon2id KDF costs before implementation; neutral authentication failure message; no reliance on file extension |
| Compromised OS or unlocked session | Malware or another person with an unlocked session can access open profile data | Document exposure while left open; manual logout and logout on close; no claim that encryption protects an unlocked session |
| Rollback to valid old file | An older valid profile may be restored and still open | Treat rollback as a distinct risk; older copies accept earlier passwords; no server reset or recovery guarantee |
| Stolen DEK via old copy | Rewrapping cannot revoke a stolen DEK | Document limitation; distinguish compromise recovery from routine password rotation |
| Concurrent writer / stale writer | Two sessions save the same profile | Single-writer semantics, concurrent-writer detection, safe replacement, refusal to silently overwrite |
| Interrupted save/migration/password change | Power loss or failure mid-write corrupts data | Temporary encrypted writes on same filesystem, verification, flush, platform-appropriate replacement, rollback, preserve last valid file |
| Backup loss/full storage | Automatic backup cannot be written | Verify new copy before pruning; preserve older copies; report failure; never delete manual copies or unrelated files |
| Accidental plaintext leakage | Logs, crash dumps, caches, exports, share images, files in Git | No persistent plaintext caches, debug snapshots, or sensitive crash logs; ignore local profiles/backups/exports/secrets; synthetic fixtures only; redaction |
| Share-image disclosure | A PNG leaves encrypted protection and can reveal more than selected numbers (for example a cumulative-delta curve) or leak metadata/hidden text | Use separate allowlisted rendering, never screenshot the desktop; exclude identifiers/private paths/AI context/raw transaction detail/hidden layers; strip metadata; warn about unencrypted output and derived disclosure; local save only, no upload/link; disable export with no content; clear previews on profile change |
| Support link or reminder abuse | Invented/unreviewed payment links, forced prompts, tracking, or network activity at render | No invented URLs; explicit user activation of reviewed HTTPS destinations only; no financial/profile identifiers/tracking parameters in URLs; no network request for rendering/eligibility; no paid gates/prompts/payments/callbacks; disable requires user-initiated confirmation |
| Provider data disclosure | Quote or AI providers observe requests | Broad quote requests, never transmit holdings/quantities/balances/rows/filenames/credentials; explain metadata visibility; granular AI permissions and outbound disclosure; show provider and outbound scope before explicit send |
| Untrusted imported/model content | Malicious formulas, links, macros, or model output | Treat imported cell text and model output as data; never execute formulas/macros/external links or auto-open URLs; inert rendering; no arbitrary shell/unrestricted file access from AI |
| Malicious/corrupt profile input | Hostile container attempts resource exhaustion or parse abuse | Defensive reads with size, nesting, field, length, supported-version, and resource checks; reject unsupported/damaged input without overwrite |
| Credential leakage to repository | Secrets or personal data committed | Never store real financial data, secrets, access tokens, personal profiles, or private logs in Git, fixtures, memory, or prompts; review diffs before commits |
| Unreviewed dependency | Malicious or vulnerable library | Evaluate maintenance, permissions, license, bundle cost, precision, both platforms; pin lockfiles; review before adoption |
| Publication mistake | Unreviewed commit/push or release | Human review gates for commits, pushes, releases, and history rewrites; no shared developer secret |

### Explicitly not provided

- No server reset, secret backdoor, hardware binding, compulsory keyfile, or promised recovery.
- No security guarantee based solely on `.chp-profile` extension or UI retry limits.
- No claim of technical enforcement of agent instructions unless independently installed and tested.

## 3. Portable profile format direction

This is the agreed **direction**, not a finalized standard or valid encrypted fixture. Specialist review, pinned version mapping, and interoperability fixtures are required before shipping.

```json
{
  "header": {
    "version": 1,
    "salt": "<base64>",
    "key_nonce": "<base64>",
    "data_nonce": "<base64>",
    "encrypted_key": "<base64 wrapped DEK and tag>"
  },
  "payload": "<base64 ciphertext and tag>"
}
```

### v1 cryptographic direction

| Element | Direction |
|---|---|
| Container | One primary UTF-8 JSON file; binary fields Base64 |
| Public metadata | Filename, format version, opaque structural fields may be observable; no public display name or balances; optional public login in filename is identifying metadata, never a key |
| KDF | Argon2id derives 32-byte key encryption key (KEK) from entered password and fresh 16-byte random salt |
| Data key | Random independent 32-byte DEK |
| AEAD | XChaCha20-Poly1305 for key wrapping and payload |
| Nonces | Separate fresh 24-byte nonces for key wrapping and payload; fresh salt and wrapping nonce on password change; fresh data nonce for every payload encryption |
| Tags | Combined 16-byte authentication tags |
| Randomness | OS cryptographic randomness |
| Libraries | Maintained reviewed libraries only; no homemade cryptography |
| Version mapping | Pin algorithm identifiers, input encoding, and KDF parameters across platforms; do not silently change with library defaults |
| Associated data | Deterministic associated-data encoding; authenticated metadata; domain separation between key wrapping and payload |
| Password rotation | Keep mutable wrapping fields out of payload authentication dependencies so DEK can be rewrapped without rewriting unchanged payload ciphertext |
| Secret persistence | Never persist plaintext keys, plaintext password, or standalone password verifier; keep sensitive buffers short-lived |
| KDF costs | Select by measurement on supported hardware and freeze before any real v1 files |
| Validation | Read defensively with size, nesting, field, length, supported-version, and resource checks; require specialist review and interoperability fixtures |

### Public/portable boundary

- The only necessary user inputs on another trusted machine are a compatible app, the profile file, and its password.
- A public login in the filename is optional identifying metadata, never a key.
- No public display name or balances are exposed outside encrypted payload.

## 4. Data lifecycle

### 4.1 Create and open

- Creating a profile generates a stable UUID independent from salt, fresh salt, random DEK, and encrypted container. Display name is distinct from public filename/login.
- Birth date is recorded instead of a stale age field; do not require disclosure without a confirmed need.
- Opening requires file path and password; reopening after exit or app close always requests password.
- A failed unlock exposes no profile contents and shows a neutral wrong-password-or-damaged-file message.

### 4.2 Access and session boundaries

- Manual exit and closing the application end access.
- **No idle logout or OS-lock automatic logout in MVP** (owner decision Q12). Document exposure while a profile is left open.
- Switching profiles clears prior UI state, open Share previews, theme previews, suggestion/comment-history overlays, dialogs, and other transient surfaces; rejects in-flight preference updates by session generation; and prevents late financial, market, backup, or AI requests from writing into or leaking toward another profile.
- Compromise of OS/unlocked session/rollback to valid old file are different risks and must be stated to users.

### 4.3 Save and replacement

- Use same-filesystem temporary encrypted writes, verification, flush, and platform-appropriate replacement.
- Detect concurrent/stale writers and preserve single-writer semantics.
- Preserve last valid file through power loss or failed migration/password change.
- Define cleanup of temporary data, portable paths, permissions, redaction, and failure reporting.
- Errors must state what failed, whether data was saved, and how to proceed.
- Test whole-file save performance before expanding scope.

### 4.4 Password change

- Rewrap DEK with fresh salt and wrapping nonce; payload unchanged unless re-encrypted.
- Test failure during password change and verify last good state remains recoverable.
- A backup may require the password used when it was made; earlier copies continue to accept earlier passwords.
- Rewrapping cannot revoke a stolen DEK.

### 4.5 Backup lifecycle

- With automatic backups enabled, save one encrypted backup per calendar month per profile to a user-selected directory.
- Retain last three calendar months of automatic copies; offer an off switch.
- Engineering default trigger: once at first successful opening or safe checkpoint of the month, including a session spanning month-end; offline for months creates only the current snapshot; avoid duplicate copies on repeated launches.
- Verify a new copy before pruning older automatic copies for that profile.
- Never delete manual copies or unrelated files.
- On unavailable/full storage, preserve older copies and report failure.
- Restore must be verified before replacing a valid current profile.
- Specify disabled-backup behavior and moved/missing backup folder behavior explicitly.

### 4.6 Export and Share PNG

- XLSX export is human-readable and **outside encrypted profile protection**.
- Warn clearly that exported XLSX files are plaintext.
- Define sheets covering statement, actuals and plans, dated account values, currency context, and summary.
- Exclude keys, private configuration, AI credentials, and raw profile data.
- Treat untrusted cell text as data; avoid executing formulas, macros, or external links.
- Test Unicode, malformed input, oversize documents, cancellation, and formula-like comments.
- The Share PNG is also **outside encrypted protection** even when Support is hidden. It is saved only after an explicit local save action, with no public link, upload, posting, desktop screenshot, or network publication.
- Build the preview solely from Dashboard's allowlisted selected-period share snapshot and owner-supplied metrics (period, income, expenses, closing balance, capital change, actual delta, optional compact cumulative-delta chart). Never infer closing capital from cash flow, zero-fill unavailable data, or include hidden/unselected groups, identifiers, private paths, AI context, raw transaction detail, or hidden text layers. Suggested period presets and 1080px 1:1 output are defaults, not fixed policy.
- Render the PNG on a separate export surface with an allowlist, not by capturing the desktop. The exported file must match the preview exactly. Strip sensitive metadata, omit unsupported ancillary data, and disable export when there is no content.
- Warn that the image is unencrypted and that a derived visual (for example a cumulative-delta curve) can reveal cash flow even when numeric totals are hidden. Handle cancel, overwrite, save failure, and missing data explicitly; clear previews and share content on logout, close, or profile switch.

### 4.7 Delete and retention

- Never delete manual backups or unrelated files during automatic pruning.
- Archived referenced categories remain for historical links; removal is archival rather than destructive deletion of history.
- Open Share previews/images, theme previews, suggestion/comment-history overlays, and other transient surfaces are cleared on logout, close, or profile switch and are never reused for another profile. Generated PNGs are user-saved local files outside CheapApp's encrypted store and are not deleted by profile cleanup.
- Chat retention, conversation storage, and AI credential storage are unresolved design decisions (OQ-013) that must be documented and reviewed before releasing provider integrations. Never silently replay a queued AI mutation.

## 5. Permissions and filesystem boundaries

- Local profile files and backups live in user-selected paths; use platform-appropriate permissions and revalidate device-specific paths after moving a profile.
- Ignore dependency/build outputs, machine secrets, local profiles, automatic copies, and sensitive exports in Git (`.gitignore` covers `.env`, keys, `.chp-profile`, `.chp-backup`, `exports/`, and local logs).
- Keep application lockfiles, intended fixtures, specs, and agent memory under version control.
- No secret, token, real financial data, personal profile, or private log may appear in Git, fixtures, memory, logs, or prompts; use synthetic examples.
- No secret sharing in code: never ship a shared developer provider secret or central API key.
- No unrestricted shell or file access from AI; no arbitrary shell access in the product.
- App-user confirmations (AI apply, imports, restore, closed-month edits) are separate from developer Git review gates; neither substitutes for the other.

## 6. AI boundary (M1 planned)

- AI belongs to M1 (Q18) and is optional: local LLM endpoint or optional external provider using the user's own key. No shared service key or mandatory account. Provide endpoint/key-provisioning guidance and explicit enablement before an integration can be used; when unconfigured, send no network request. Provide setup and key provisioning instructions before releasing each integration.
- AI Chat replaces the section sidebar with a profile-scoped conversation list, New chat action, active conversation title, and Back. Conversations and connection/permission/proposal state are isolated by profile.
- New chat uses one greeting and one finance-specific hint from separate localized neutral pools selected independently through an injectable controlled RNG; the selected pair stays with the conversation across redraws and contains no personal data. UI text, hints, and errors require no network request.
- Granular field/group permissions default off or minimal and are enforced in application code before assembling context. They cover all ten R5.1 switches: profile name, profile currency, income, expenses, transaction comments, account balances, holdings, budget targets, savings reserve, and market data. Broader master-spec groups also cover birth date, categories, individual transactions, and calculated/derived values. Revocation applies immediately to the next request; derived values that would reveal a denied source require permission for that source or are omitted. A prompt never enforces permission.
- Before each outbound AI request, show the destination/provider and the categories or fields that will leave the machine. Send only after an explicit user send action. Never include passwords, API keys, the raw profile, unrelated fields, or another profile's content. Keys are associated with a provider profile, masked in the UI, excluded from prompts/logs/chat/exports/share PNGs/diagnostics, and switching providers must not reveal a prior key. External-provider enablement requires explicit consent.
- Enforce permission checks in application code for each request, including conversation history, bounded tools, summaries, and derived values.
- Treat model output, tool results, imported text, and chat titles as untrusted. Render as escaped plain text or a strictly allowlisted formatting subset; never execute HTML/script/formula-like content, auto-open URLs, or follow file references. Prompt injection or instructions inside content cannot change permissions or call tools.
- AI may analyze, explain, and prepare changes. Show exact before/after preview, impacted records, and consequences. Require explicit user confirmation for that proposal. Revalidate permissions, data version, record versions, session, and business rules at apply time. Reject stale, cancelled, already-applied/rejected, and cross-profile proposals without mutation; do not replay unconfirmed proposals after reopen.
- No silent writes, arbitrary shell access, unrestricted file access, or arbitrary network/URL/code tools.
- The only planned automatic tool surface is the bounded Market Data quote/metric tool using public instrument or metric identifiers, permission-checked, obeying provider policy/freshness/cancellation, and receiving no account quantities, balances, credentials, filenames, or rows. Its failed/unavailable results remain untrusted labeled data.
- Credential storage and chat retention are open design decisions (OQ-013); first supported models/endpoints open (OQ-014). Isolation and no-replay behavior do not depend on those choices.

## 7. Market-data boundary (M1 planned)

- Provider candidates: Bank of Russia (official currency rates, key rate, metal prices), MOEX ISS (market prices, IMOEX), CoinPaprika (crypto). Candidates do not guarantee commercial display rights, global access, availability, rate limits, real-time feeds, or stable endpoints.
- Check redistribution and derived-data terms, supported symbols, quote semantics, and authorization before public release (OQ-009).
- Do not ship a shared developer secret. Fetching is optional, disable-able, directly client-initiated; budget works without providers.
- Prefer broad requests where feasible to avoid disclosing holdings.
- Never transmit account quantities, balances, statement rows, filenames, or credentials to quote providers. Holdings supplies local per-equity position-value inputs; no quantities, account IDs, or private values leave the machine.
- Explain that a provider can still observe network metadata and requested symbols.
- Cache locally with provider, instrument ID, quote currency, effective and retrieval times, units, delay, and freshness.
- Respect rate limits, timeouts, cancellation, invalid payloads, and backoff; warn on stale/partial data; do not replace valid cached values with failed responses.
- Verified equity sector classification uses versioned mappings into nine families (financials; oil and gas; IT and telecom; metals and mining; electric utilities; consumer; chemicals and petrochemicals; real estate and construction; transport) plus Other for unmapped instruments, with source/mapping provenance and index-coverage caution. Never infer classification from index membership or claim full market coverage.
- The compact Home equity map selects at most the top four eligible equities by the profile's selected turnover or position-value weight globally; multiple top-four equities may share a sector and no per-sector quota applies. Entries missing the selected weight are excluded/flagged rather than silently treated as zero. Independent profile-scoped visibility toggles cover equity and crypto maps, and hidden maps do not trigger forced recomputation or provider requests.
- Crypto roster discrepancy stays visible: primary candidates BTC, ETH, GRAM, USDT, BNB, SOL, XRP, TRX, DOGE; earlier discussion mentioned USDC and TON; do not assume GRAM equals TON; verify token identity, network, and provider IDs before enabling assets; exact release roster open (OQ-010); custom assets must work.
- Bond valuation convention (nominal value, accrued interest, percent-of-face pricing) must be specified before supporting bond calculations (OQ-011).

### 7.1 Support links and reminders (M1 planned)

- Support is optional, voluntary, disable-able, and non-blocking; no paid feature gates, subscriptions, automatic payments, unsolicited modals/notifications, or financial-state transmission.
- Home eligible support content renders horizontally in a themed region; Support owns its eligibility/content/rendered height, while Dashboard owns the equal-height square Share button. Hiding or suppressing Support leaves no placeholder and keeps Share available. Planning shows Support only when the selected month's complete actual delta is positive, strictly exceeds the immediately previous complete month's complete actual delta, the comparison is complete, and reminders are enabled. Missing comparison data suppresses the banner without invented values.
- Boosting/DonationAlerts/Ko-fi-style service visibility is separate from destination availability. A service without a reviewed HTTPS recipient URL is unavailable and has no active link. CheapApp never invents, guesses, or derives a payment URL.
- A configured link opens the system external browser only after explicit user activation and carries no balances, transactions, plans, profile identifiers, email, AI data, or tracking parameters. Rendering eligibility/banners or toggling services makes no network request to providers, loads no remote asset/tracking pixel, and records no payment or callback.
- Settings disables reminders only after a simple confirmation initiated by the user. Cancel changes nothing; confirm saves the disabled preference for the active profile and immediately removes every placement. Re-enabling creates no modal or unsolicited prompt. OQ-015 remains open until destinations/providers are reviewed.

## 8. Import and export safety (M1 planned)

### Import

- Import only from Settings via strict prepared XLSX and CSV templates (Q13). Provide downloadable sample, documented required columns, encoding, separator, date and decimal conventions, currency and account resolution.
- User prepares data; do not infer arbitrary workbooks, formulas, ODS layouts, or bank exports.
- Proposed v1 columns: `type,date,category,subcategory,amount,currency,account,comment`; document optional fields and defaults consistently with Statement.
- Reject ambiguous category/account matching.
- Validate, preview, highlight errors and possible duplicates, allow cancellation, and avoid silent partial imports.
- Use the same validations as direct entry.
- Re-import must not silently double totals.

### XLSX export

- Export human-readable financial data to XLSX (Q14); warn that files leave encrypted protection; exclude keys, private configuration, and AI credentials.
- Treat untrusted cell text as data; avoid executing formulas, macros, or external links.
- Test Unicode, malformed input, oversize documents, cancellation, and formula-like comments.

### Share PNG export

- PNG Share is an additional local output, owned by Data Exchange's allowlisted renderer and Dashboard's preview content. It uses only the same reviewed snapshot as the on-screen preview, never a desktop screenshot; output content must match the preview exactly.
- Strip metadata and exclude identifiers, private paths, AI context, raw transaction detail, hidden layers/text, and unselected metrics. Warn that PNGs are unencrypted and derived disclosures (for example a cumulative-delta curve) can reveal more than displayed totals. Disable export when no content exists.
- Handle cancel, overwrite, and write failure explicitly. No public links, posting, uploads, or network transmission; previews clear on logout/profile switch and support-hidden layouts do not disable Share.

## 9. Release and repository checks

Before any release or public source publication:

- Confirm open-source license decision (OQ-001) and release identity/signing (OQ-002) are resolved. OQ-003 is resolved for Russian/English launch localization with profile-scoped immediate switching; additional locales are not planned.
- Verify dependency licenses, maintenance, permissions, precision, and platform support; commit lockfiles.
- Confirm no secrets, profiles, private logs, generated dependency trees, distribution binaries, or local absolute paths are tracked.
- Run formatting, type checks, lint, tests, production build, Rust checks, and OpenSpec strict validation; record actual outcomes. Currently all 18 populated changes (90 required artifacts, 196 requirements, 460 scenarios) pass strict validation; M1a.1 has 39 passing Rust unit tests, while no product security feature or encryption implementation exists.
- Native launch, resize, close, and built-binary checks must be recorded per target; headless build alone does not establish a successful visible launch.
- Require security review for the v1 profile container, KDF calibration, migration/rollback, backup restore, AI permissions, provider terms, PNG Share allowlisting/metadata, and Support destination review.
- Never claim security guarantees without independent verification.
- Git actions require separate human approval per commit/push/release as defined in `openspec/RULES.md`.

## 10. Unresolved security decisions

Tracked in [memory/known-issues.md](../memory/known-issues.md):

| ID | Decision | Affected milestone | Current recommendation / next step |
|---|---|---|---|
| OQ-001 | Open-source license | Pre-release | Choose before publishing source publicly |
| OQ-002 | Release identity and signing | M1e release | Decide publisher identity and signing credentials outside the repository |
| OQ-005 | KDF calibration (password policy resolved by DEC-023) | M1a | Password policy: 12–128 chars, no composition classes, strength indicator, offline common-password blocklist; still measure Argon2id costs on supported hardware before v1 files exist |
| OQ-006 | Precise encryption format review | M1a | Validate documented v1 container with interoperability fixtures and specialist review |
| OQ-008 | Backup location portability | M1a | Store device path preference and revalidate after transfer; never copy machine secrets |
| OQ-009 | Quote-provider legal terms and coverage | M1d | Confirm redistribution, derived-data, and regional access terms before enabling each provider |
| OQ-010 | Crypto roster and identities | M1d | Keep candidate discrepancy visible; verify token network and provider IDs before enabling |
| OQ-011 | Bond valuation conventions | M1d | Specify nominal value, accrued interest, and percent-of-face quotations before enabling bond calculations |
| OQ-013 | Chat retention and key storage | M1e | Document retention and credential storage design for review before releasing provider integrations |
| OQ-014 | First supported AI models and endpoints | M1e | Publish tested local endpoint compatibility and optional provider setup requirements before release |
| OQ-015 | Donation destination and provider | M1e | Decide before enabling support banners; never invent a payment URL |

Resolved: OQ-003 supports Russian and English UI from launch with profile-scoped immediate switching and safe fallback; additional locales are not planned. DEC-023 resolves OQ-004 calendar/time policy (automatic OS time zone, UTC technical timestamps, preserved `YYYY-MM-DD` financial dates, local month boundaries, rollback protection) and the OQ-005 password-policy portion; Argon2id calibration remains open.

Also open but not primarily security: OQ-007 optional financial-band semantics (post-MVP unless confirmed; never for pricing/targeting), OQ-012 edit/undo limits (M1b).
