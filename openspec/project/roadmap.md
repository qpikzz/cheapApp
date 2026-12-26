# CheapApp roadmap

This roadmap follows the master specification delivery sequence and separates actual repository status from planned work. Internal sequencing never shrinks the public MVP.

## 1. Current repository status (verified after M1a.1 domain/foundation increment)

| Area | Status | Evidence / limitation |
|---|---|---|
| B0 blank desktop shell | **Implemented** | Tauri 2 + React shell; typecheck, test, build, cargo fmt/check/clippy verified on the available host |
| Native desktop smoke (B01–B04) | **Verified on Windows dev and built automation; offline/Linux pending** | After the approved local Pocket favicon fix, Windows dev- and built-mode smoke both passed on 2026-12-26 with zero console errors: one owned app window, DOM mount, resize/minimize/restore, close, cleanup, isolated state unchanged, and built exit code 0 verified (dev wrapper exit unverified by design). Real offline launch, human visual review, and Linux are not verified. Owner-reported manual Windows blank-window observation remains separate |
| B0 tooling and tests | **Implemented** | Root npm scripts, strict TypeScript, Vite/Vitest config, 6 blank-root tests plus 30 native-smoke helper fixtures (36 total) |
| B0 lint | **Implemented and fixed** | `tests/native-smoke.mjs` Node globals fixed in `eslint.config.js`; lint rerun passes |
| Project foundation docs | **Implemented (Phase 1)** | `README.md`, `CHANGELOG.md`, 7 documents in `openspec/project/` |
| Memory reconciliation | **Implemented** | Links, Q20, attribution, contrast, security rules, actual completion claims, and Phase 4–7 counts and review wording reconciled |
| OpenSpec change specifications | **Complete for planning** | All 18 changes populated with 90 required artifacts and strict-validated: 196 requirements and 460 scenarios |
| B01–B05 scenario specs | **Specified; Windows dev/built automation passed** | `specs/desktop-shell/spec.md` and progress log exist; B05 test passes; Windows dev and built native smoke both passed after the favicon fix; real offline launch, human visual review, and Linux pending; owner-reported manual Windows observation recorded separately |
| M1a.1 domain/filesystem foundation | **Implemented and unit-tested** | `src-tauri/src/{domain,filesystem,platform}`: exact decimal/currency/money, calendar/time providers and rollback detection, typed UUID v4 IDs, safe user-data layout/resources, external portable profile paths; 39 Rust tests pass; no Tauri commands/UI/storage added |
| Remaining M1a–M1e product features | **Specified only; not started** | No profiles/storage/encryption/backup/UI/product code or feature dependencies beyond foundation `uuid`/`time`; all 16 original M1 delta specs authored across M1a–M1e, no M1 product tests executed |
| Native Linux verification | **Blocked / pending host** | Windows host available; Arch Linux and Ubuntu hosts not available |
| Git publication | **Not authorized** | Branch `main` tracking `origin/main`; previous commit `d49b4a5`; M1a.1 code/dependency/OpenSpec/doc changes are unstaged/untracked; nothing staged, committed, pushed, or archived |

Phase 5 documentation is complete for all 17 populated changes: `add-personalization`, `add-data-exchange`, `add-ai-assistant`, and `add-support` were authored, and six destination navigation, shared display currency, RU/EN launch localization, Market Data sector eligibility/weighting, Budget Summary coverage, Dashboard Home/share/Support boundary, Statement suggestion behavior, Planning layout/comparison, AI approval/disclosure, Support eligibility, and Data Exchange share-export boundaries were reconciled to `CheapApp-Desktop-r5.1.html`. The selected-period anchor is accepted as DEC-014/IR-002, and OQ-003 is resolved for RU/EN launch localization only. Global `npm run validate:specs` passes 17/17; Phase 5 verification recorded passing typecheck, lint, tests (pre-Phase 6 count: 2 files, 28 tests), frontend build, Rust fmt/check/clippy, zero discovered Rust tests, and static documentation audits (85 artifacts, 182 requirements, 433 scenarios, no requirement body over 500 characters, no broken local Markdown links).

Phase 6 (2026-12-26) repaired the B0 native harness without changing product code. The Windows window guard now counts only the verified owned `Tauri Window` titled `CheapApp`, separately classifies the confirmed `Tao Thread Event Target` runtime helper, preserves all-window diagnostics, rejects unknown/duplicate/ambiguous windows, and revalidates the app handle before each window action. Fixture coverage increased to 30 native tests (36 total with 6 blank-root tests). A fresh release build passed Windows built-mode smoke with Vite stopped and network available. No M1 feature is implemented, no M1 tests exist, and the owner-reported manual Windows blank-window observation remains separate evidence. Earlier Phase 4/5 review packages remain historical snapshots; a new archive is not claimed. Independent AI review is not human review, and a final human review/commit decision is pending.

Phase 7 (2026-12-26) fixed the dev `/favicon.ico` blocker with the approved local Pocket mark (`public/CheapApp-Pocket.svg` linked from `index.html`) and redirected npm's wrapper tool cache to a separate isolated tooling directory while preserving application-state snapshots. Windows dev smoke then passed with exit 0, zero console errors, process/port cleanup, and isolated state unchanged; Windows built smoke also re-passed after a fresh release build. Real offline launch, human visual review, and Linux native checks remain pending.

M1a.1 (2026-12-26) implemented the pure Rust domain/filesystem foundation (`domain::{decimal,currency,money,calendar,ids,error}`, `filesystem`, `platform::time`) with 39 passing unit tests, added pinned `uuid 1.30.0`/`time 0.3.55` dependencies, created `add-domain-foundation`, appended policy requirements to six consumer specs, and reconciled DEC-023/DEC-024 across current docs. Current strict validation passes 18/18 (90 required artifacts, 196 requirements, 460 scenarios). No Tauri commands, UI, encryption/storage, backups, providers, or product features were added; all product implementation and scenario tests remain pending.

## 2. Milestone dependencies

```text
B0 blank shell + docs
        |
        v
M1a domain primitives, profiles, sessions, settings foundation, backups
        |
        v
M1b categories, keyboard statement, accounts, currency conversion
        |
        v
M1c planning, monthly closure, summary, allocation, reserve coverage
        |
        v
M1d holdings, market adapters, dashboard, template data exchange
        |
        v
M1e five-theme coverage, AI controls/chat, support banners, release checks
        |
        v
Post-MVP candidates (separately approved)
```

Each milestone depends on verified behavior from prior slices. Design tokens and privacy boundaries must be designed earlier than their implementation slices.

## 3. B0 — Bootstrap

**Scope**: one native blank `CheapApp` window; mounted React root with one empty `main[data-testid="cheapapp-blank-root"]`; local Vite/Tauri tooling; strict TypeScript; blank-root tests; native smoke procedure; agent rules, memory, project docs, and proposed change specs. This is the only implementation authorized by the master assignment.

**Readiness criteria**:

- Clean setup via `npm ci`; lockfiles committed.
- `npm run typecheck`, `npm test`, `npm run lint`, and `npm run build` pass with recorded outcomes.
- Rust format/check/clippy outcomes recorded; M1a.1 added 39 passing Rust unit tests; product-capability tests remain planned.
- Native dev shell and built binary smoke recorded per target; Windows host record, Arch/Ubuntu pending until run.
- No template demo content, no feature UI, no profile creation, no remote assets, no live provider requests.
- Documentation, memory, and change specs are substantive and validated; placeholders are not reported complete.

**Current gaps**: B0 scenario spec and progress log exist and strict validation passes for `bootstrap-desktop-shell`; Windows dev-mode and built-mode automated smoke both passed on 2026-12-26, including window guards, DOM mount, resize/minimize/restore, close, cleanup, zero console errors, and isolated state. Real offline launch, human visual review, and Linux native checks remain pending. The owner-reported manual Windows blank-window observation is recorded separately. All 16 M1 change spec sets are populated and strict-validated. No M1 implementation or M1 tests exist.

## 4. M1a — Foundation and safe profiles

**Capabilities**: `add-profiles`, `add-profile-storage`, `add-backups`, `add-personalization` (settings/tokens foundation), domain primitives.

**Dependencies**: B0 shell and approved M1a specs.

**Deliverables**:

- Pure Rust domain primitives for money/precision, dates/periods, stable IDs, validation, and user filesystem/resource safety (`add-domain-foundation` implemented with 39 passing unit tests; no Tauri commands/UI).
- Portable encrypted profile container direction (Argon2id KEK, random DEK, XChaCha20-Poly1305, pinned version mapping, defensive read, safe replacement, migration/rollback, concurrent-writer detection).
- Profile create/select/open/switch/manual exit; password required on every reopen; no idle or OS-lock logout (Q12); UI cleared on switch; failed unlock reveals nothing.
- Optional monthly encrypted backups, last three calendar months, verify before prune, never delete manual copies, restore safety.
- Settings foundation and per-profile theme-token architecture; no feature screens yet.

**Required coverage**: A15, A16, A18 plus interruption, stale writer, unusual filename, cross-OS move, password-change failure, backup storage failure, moved/missing folder, restore verification.

**Open decisions**: OQ-001, OQ-005 KDF calibration (password policy resolved by DEC-023), OQ-006, OQ-008; OQ-004 calendar/time policy resolved by DEC-023.

**Readiness criteria**: approved-and-complete delta specs/design/tasks/progress; encryption specialist review and interoperability fixtures; password/KDF calibration frozen; tests planned for normal/failure/boundary paths; memory and traceability updated with actual evidence only.

## 5. M1b — Core ledger

**Capabilities**: `add-categories`, `add-statement`, `add-accounts`, `add-currencies`.

**Dependencies**: M1a profiles/sessions/storage and domain primitives.

**Deliverables**:

- Categories: start 3–4 parents × 3–4 children total covering income and expenses; editable; archive referenced items; stable IDs; renames keep history; duplicate labels under different parents allowed; proposed seed Income (Salary, Gifts, Interest), Food (Groceries, Dining, Delivery), Home (Rent, Utilities, Supplies), Transport (Transit, Taxi, Fuel).
- Statement: dense keyboard table (`Tab` next empty cell, `Enter` validate/commit/new row), required/optional fields, dependent suggestions, search/filter/sort/undo, duplicate with new IDs, spare blank grid cells, row-level errors preserving input; no transfer/recurring/draft/split/receipt features; refunds are separate income rows; intentional row actions affecting closed months warn, check source/destination on date moves, use one confirmation naming affected months for batches, cancel unchanged, and preserve account observations on confirm.
- Accounts: five types, one native currency per monetary account, credit-only negative balance, actual credit debt subtracted once, unused credit limits excluded, dated manual observations (one per day, replacement supersedes, no synthetic days, latest on/before date), holdings quantities, charts and baseline rules.
- Currencies: RUB, USD, EUR, JPY, CNY, GBP, TRY, KZT, BYN, AED; immutable base, reversible display, native currency; Bank of Russia dated rates with manual override; `A × S / T`; offline cached rate age and manual entry; pending/incomplete results; no re-conversion of rounded display values.

**Specification status**: `add-profiles`, `add-profile-storage`, `add-backups`, `add-personalization`, `add-categories`, `add-statement`, `add-accounts`, and `add-currencies` are authored and strict-validated (no code or executed tests). Personalization covers profile-scoped six-destination navigation, shared header/Settings display currency, five themes with Light/Dark-only custom accents, accessibility, and RU/EN launch localization. **Required coverage**: A01–A04, A11–A16, A18 plus identical month names across years, saved-comment scope, refund totals, edit/delete/undo under active filters, provider outage, zero holdings, fractional quantities, and missing rates.

**Open decisions**: OQ-012 edit/undo limits.

**Readiness criteria**: four complete delta specs with requirement/scenario mapping; statement rows never mutate account observations; confirmed currency preview facts; keyboard workflow verified; tests planned and later executed with synthetic data only.

## 6. M1c — Planning and summary

**Capabilities**: `add-planning`, `add-budget-summary`.

**Dependencies**: M1b categories, statement, accounts, currencies.

**Deliverables**:

- Planning: month/year navigation including future periods; blank plan or copy previous plan/actuals as independent snapshots (February is missing when blank, plan-copy target, or actual-spending target with no unused amount added; later January corrections leave copied targets unchanged); no unused-limit carryover (Q10); editable allocation shares inherited independently from copied amounts and new eligible accounts entering at 0%; parent Auto target from present children with persistent explicit override until Auto is restored; over-allocation callout; missing limit differs from intentional zero; one vertically scrolling table layout with separate income/expense tables, expandable subcategories, inline plan-vs-actual differences without a separate column, four independent drillable plan/actual × income/expense pies, half-width grouped allocation editor, and adjacent conditional Support slot; automatic closure on first day of next month across year boundaries/reopening that never mutates Statement rows or observations; warned intentional closed-month actions with source/destination checks, single batch confirmation, cancellation leaving data unchanged, and confirmation recalculating affected results while preserving account observations and copied plans (Q01); overrun warnings only on Home and subtle inline Planning cues.
- Budget summary: actual delta = income − expenses; planned delta comparison only; editable destination shares totaling exactly 100%; recommended `max(0, actual delta) × share / 100`; zero on deficit; display suggestions only; reserve accounts individually selectable (Q02); primary and secondary coverage owned by Budget Summary with pending-input dependencies (pending income leaves complete coverage valid; pending selected-month expense makes primary incomplete with known reserves visible; pending historical expense makes only secondary incomplete; missing reserves leave complete delta and recommendations usable); secondary three-closed-month average uses the accepted selected-period anchor DEC-014/IR-002 (closed March uses January–March; open April anchors to March; closed April uses February–April); zero denominator "No expenses"; incomplete history with available closed-month count; untracked months excluded.

**Specification status**: `add-planning` and `add-budget-summary` are authored and strict-validated (no code or executed tests), including shared pending-conversion and aggregate-rounding consumer contracts, accepted anchor DEC-014, and Phase 4/5 review corrections. **Required coverage**: A05–A10 plus zero-denominator, incomplete history, closed-month correction/closure neutrality, over-allocation, independent copied plans, missing comparison data, and pending-input coverage cases.

**Open decisions**: coverage display precision and credit-account selection review; OQ-004 calendar/time policy is resolved by DEC-023, and DEC-014/IR-002 is accepted and resolved.

**Readiness criteria**: complete delta specs and designs; no money transfer or account mutation; deterministic allocation rule verified (displayed total equals distributable); closure neutrality and intentional closed-month actions verified; coverage dependency cases observable; zero/incomplete states observable; tests planned and later executed.

## 7. M1d — Valuation, dashboard, and exchange

**Capabilities**: `add-holdings`, `add-market-data`, `add-dashboard`, `add-data-exchange`.

**Dependencies**: M1a–M1c.

**Deliverables**:

- Holdings: brokerage/crypto positions with instrument identity, dated quantities, native quote currency, price/source/date/valuation; custom assets with manual prices; asset lookup with manual fallback; unit normalization; stale/unsupported price markers; bond convention prerequisite; no trade ledger/cost basis/tax/realized return accounting.
- Market data: optional client-initiated providers (Bank of Russia, MOEX ISS, CoinPaprika); legal/coverage review; no holdings/balances/rows/filenames/credentials transmitted; cache provenance and freshness; timeouts/rate limits/backoff/cancellation; stale/partial flags; crypto roster discrepancy kept visible (primary candidates BTC, ETH, GRAM, USDT, BNB, SOL, XRP, TRX, DOGE; earlier mention of USDC and TON; GRAM not assumed equal to TON).
- Dashboard: fixed Home with daily-observation capital plot (week/month/year switching, tooltip), personal row with actual income/expenses/plan/delta/coverage, horizontally scrolling attention cards distinguishing projected risk from observed overrun, and overrun banners only here; consumes Budget Summary-owned primary/secondary coverage without recomputing it, preserving known reserves for pending selected-month expenses and complete primary coverage for pending income alone; reports rates/IMOEX/currencies/metals; top-four compact equity map globally and expanded nine-family sector map plus Other, with independent profile-scoped equity/crypto visibility and turnover/position-value weighting; labels for value/period/source/freshness; keyboard alternatives to color/hover; unavailable feeds degrade explicitly; equal-height Share square beside Support with local sanitized PNG export using the same allowlisted snapshot as preview.
- Data exchange: strict prepared XLSX/CSV import (Q13) with template/sample/required columns/encoding/separator/date/decimal/currency/account conventions; preview errors/duplicates; cancellation; no silent partial import; re-import no silent doubling; XLSX export (Q14) with defined sheets, plaintext warning, secrets excluded, formula/macro/link safety, Unicode/malformed/oversize tests; PNG share export metadata stripping and no desktop capture/upload.
- Holdings supplies local aggregated per-equity position-value/to-turnover inputs to Market Data; Market Data owns verified classification, eligibility, top-four selection, and weighting; missing required weights exclude entries instead of zero.

**Specification status**: `add-holdings`, `add-market-data`, `add-dashboard`, and `add-data-exchange` are authored and strict-validated (no code, live provider calls, or executed tests), with Phase 4/5 consumer alignment and R5.1 review corrections. **Required coverage**: A20, A21 plus fractional quantities, manual prices, zero holdings, unknown instruments, provider outages, malformed import, cancellation, formula-like comments, sanitized PNG, and pending-coverage-input presentation.

**Open decisions**: OQ-009, OQ-010, OQ-011, and unresolved dashboard accessibility review items. Chart/dashboard keyboard and non-color coverage is specified, but native target verification remains a release gate.

**Readiness criteria**: specs complete; provider terms checked before enabling; no fabricated prices/intraday data/zeros; import/export safety tests planned; dashboard accessible without color/hover.

## 8. M1e — Release capabilities

**Capabilities**: `add-personalization` (full five-theme coverage), `add-ai-assistant`, `add-support`, plus cross-platform release checks.

**Dependencies**: M1a–M1d.

**Deliverables**:

- Five complete themes (Light, Dark, Y2K, Premium, Cosmos) with profile-scoped semantic tokens, accessible contrast, non-color cues, reduced motion, fixed layout (Q15, Q16); custom accent editing limited to Light/Dark; RU/EN launch localization with immediate switching; complete Settings coverage including shared display currency, map choices, and support reminders.
- AI in M1 (Q18): local LLM endpoint and optional external provider using user key; setup/key provisioning instructions; no shared service key; profile-scoped conversation list/New chat/Back replacing section navigation; injectable-RNG stable greeting/hint pools; granular default-off permissions enforced in application code before context/history/tools/summaries/derived values; disclosure before explicit send; untrusted output/imported text rendered inert; exact before/after previews; explicit confirmation; apply-time revalidation and stale/cancelled/already-applied/cross-profile rejection without mutation (Q17); no silent writes/shell/arbitrary filesystem/URL/code tools; bounded public-data Market Data tools only; chat retention and credential storage decisions still open (OQ-013/OQ-014).
- Support in M1 (Q19): optional voluntary contributions with no paid gates, subscriptions, automatic payments, unsolicited modals, notifications, or financial-data transmission; horizontal Home placement with reviewed HTTPS service actions laid out horizontally beside the equal-height Share square (when Support is hidden, propose the R5.1 reference's `136px` standalone Share square as a responsive default, not fixed policy); Planning adjacent slot only when current complete actual delta is positive and strictly exceeds the immediately previous complete month's complete delta and reminders are enabled, suppressed without complete comparison data, with the eligible banner's heading left and vertically stacked reviewed HTTPS service actions right within the half-width allocation region; reviewed link visibility independent from service visibility; disable reminders in Settings requires confirmation, cancel writes nothing, confirm hides placements immediately, re-enable has no modal; never invent or activate payment URL; destination/provider remains open (OQ-015).
- Cross-platform release checks for Windows, Arch Linux, Ubuntu: native launch/binary smoke, keyboard navigation, all five themes, accessibility, privacy, packaging/signing/identity decisions (OQ-002; OQ-003 resolved as RU/EN launch locales).

**Required coverage**: A17–A19, A22 plus theme contrast/keyboard checks, support suppression, cross-profile isolation, credential/privacy review.

**Readiness criteria**: all required checks executed and recorded per target; no claim of completion for unrun Linux checks; human review and release authorization separate from Git approvals.

## 9. Post-MVP candidates and exclusions

**Possible later work (not promised for MVP)**: layout customization, theme editor, mobile client, trade ledger and investment performance, additional import adapters.

**Exclusions that must not be reintroduced as promised roadmap items**: welcome page/sidebar/dashboard/etc. at B0; statement transfer type/internal transfers/recurring entries/automatic drafts/receipt photos/split editor; trade ledger/tax/realized returns in MVP holdings; unused-limit carryover; bank transfer or automatic postings from budget summary; idle/OS-lock logout in MVP; universal workbook mapping/ODS/bank import; formula/macro execution on import/export; layout customization/theme editor in MVP; paid gates/subscriptions/unsolicited support modals; mandatory server/hosted account/telemetry/cloud sync/local HTTP backend/central API key/SQL database for portable format; shared developer provider secret; homemade cryptography.

## 10. Open decisions by milestone

| Milestone | Open decisions |
|---|---|
| Pre-release | OQ-001 license; OQ-002 release identity/signing (OQ-003 resolved as RU/EN launch locales) |
| M1a | OQ-005 KDF calibration only (password policy resolved by DEC-023); OQ-006 encryption review; OQ-008 backup path portability (calendar/time policy resolved by DEC-023) |
| M1b | OQ-012 edit/undo limits |
| M1c | None additional (Q01–Q03, Q10 and DEC-014/IR-002 resolved) |
| M1d | OQ-009 provider legal/coverage; OQ-010 crypto identities/roster; OQ-011 bond conventions |
| M1e | OQ-013 chat retention/key storage; OQ-014 first AI models/endpoints; OQ-015 donation destination/provider |
| Post-MVP unless confirmed | OQ-007 optional financial-band semantics |

Full descriptions and owners are in [memory/known-issues.md](../memory/known-issues.md). None of these open items justifies suppressing a corresponding specification, and none blocks the B0 blank shell.

## 11. Verification and review gates

- Each milestone must have complete OpenSpec artifacts before implementation is considered ready: `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/<capability>/spec.md`.
- Planned scenarios are not executed tests. Traceability must separate planned from executed evidence.
- Do not report an artifact as completed without verifying existence and substantive content; never record unverified completion in memory.
- Git commit/push/release actions require separate explicit human approval per `openspec/RULES.md`.
