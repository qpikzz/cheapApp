# CheapApp roadmap

This roadmap follows the master specification delivery sequence and separates actual repository status from planned work. Internal sequencing never shrinks the public MVP.

## 1. Current repository status (verified in Phase 1–3 authoring)

| Area | Status | Evidence / limitation |
|---|---|---|
| B0 blank desktop shell | **Implemented** | Tauri 2 + React shell; typecheck, test, build, cargo fmt/check/clippy verified on the available host |
| Native desktop smoke (B01–B04) | **Pending** | Hardened harness and documented procedure exist; automated native runs not executed. Owner reported manually launching on Windows and observing the expected blank window; this is owner-reported manual evidence only, not automated/built/offline/resize/close/Linux verification |
| B0 tooling and tests | **Implemented** | Root npm scripts, strict TypeScript, Vite/Vitest config, 6 blank-root tests plus 22 native-smoke helper fixtures |
| B0 lint | **Implemented and fixed** | `tests/native-smoke.mjs` Node globals fixed in `eslint.config.js`; lint rerun passes |
| Project foundation docs | **Implemented (Phase 1)** | `README.md`, `CHANGELOG.md`, 7 documents in `openspec/project/` |
| Memory reconciliation | **Implemented** | Links, Q20, attribution, contrast, security rules, actual completion claims, and Phase 3 counts reconciled |
| OpenSpec change specifications | **Partial** | 9 changes populated with 45 artifacts and strict-validated; 8 remaining changes are placeholders and fail validation with "no deltas" |
| B01–B05 scenario specs | **Specified; native automated evidence pending** | `specs/desktop-shell/spec.md` and progress log exist; B05 test passes; owner-reported manual Windows observation recorded; automated B01–B04 native evidence pending |
| M1a–M1e product features | **Not started** | No M1 code or feature dependencies; 8 M1 delta specs authored across M1a/M1b/M1d, no tests executed |
| Native Linux verification | **Blocked / pending host** | Windows host available; Arch Linux and Ubuntu hosts not available |
| Git publication | **Not authorized** | Branch `main` at `ce53043` tracking `origin/main`; Phase 3 edits are unstaged/untracked, nothing staged, committed, or pushed in this work |

Phase 3 financial-core specification authoring is complete for `add-categories`, `add-statement`, `add-accounts`, `add-currencies`, and `add-holdings`; Phase 2 human review and the owner-reported manual Windows observation are recorded in the change progress logs. Later phases for the 8 remaining placeholder changes and all M1 implementation are not started.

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
- Rust format/check/clippy outcomes recorded; zero discovered Rust tests stated honestly if applicable.
- Native dev shell and built binary smoke recorded per target; Windows host record, Arch/Ubuntu pending until run.
- No template demo content, no feature UI, no profile creation, no remote assets, no live provider requests.
- Documentation, memory, and change specs are substantive and validated; placeholders are not reported complete.

**Current gaps**: B0 scenario spec and progress log exist and strict validation passes for `bootstrap-desktop-shell`; the owner-reported manual Windows blank-window observation is recorded, but automated native/built/offline/resize/close evidence is not. 8 M1 change spec sets remain placeholders; Linux native checks are pending.

## 4. M1a — Foundation and safe profiles

**Capabilities**: `add-profiles`, `add-profile-storage`, `add-backups`, `add-personalization` (settings/tokens foundation), domain primitives.

**Dependencies**: B0 shell and approved M1a specs.

**Deliverables**:

- Pure Rust domain primitives for money/precision, dates/periods, stable IDs, validation.
- Portable encrypted profile container direction (Argon2id KEK, random DEK, XChaCha20-Poly1305, pinned version mapping, defensive read, safe replacement, migration/rollback, concurrent-writer detection).
- Profile create/select/open/switch/manual exit; password required on every reopen; no idle or OS-lock logout (Q12); UI cleared on switch; failed unlock reveals nothing.
- Optional monthly encrypted backups, last three calendar months, verify before prune, never delete manual copies, restore safety.
- Settings foundation and per-profile theme-token architecture; no feature screens yet.

**Required coverage**: A15, A16, A18 plus interruption, stale writer, unusual filename, cross-OS move, password-change failure, backup storage failure, moved/missing folder, restore verification.

**Open decisions**: OQ-001, OQ-004, OQ-005, OQ-006, OQ-008.

**Readiness criteria**: approved-and-complete delta specs/design/tasks/progress; encryption specialist review and interoperability fixtures; password/KDF calibration frozen; tests planned for normal/failure/boundary paths; memory and traceability updated with actual evidence only.

## 5. M1b — Core ledger

**Capabilities**: `add-categories`, `add-statement`, `add-accounts`, `add-currencies`.

**Dependencies**: M1a profiles/sessions/storage and domain primitives.

**Deliverables**:

- Categories: start 3–4 parents × 3–4 children total covering income and expenses; editable; archive referenced items; stable IDs; renames keep history; duplicate labels under different parents allowed; proposed seed Income (Salary, Gifts, Interest), Food (Groceries, Dining, Delivery), Home (Rent, Utilities, Supplies), Transport (Transit, Taxi, Fuel).
- Statement: dense keyboard table (`Tab` next empty cell, `Enter` validate/commit/new row), required/optional fields, dependent suggestions, search/filter/sort/undo, duplicate with new IDs, spare blank grid cells, row-level errors preserving input; no transfer/recurring/draft/split/receipt features; refunds are separate income rows.
- Accounts: five types, one native currency per monetary account, credit-only negative balance, actual credit debt subtracted once, unused credit limits excluded, dated manual observations (one per day, replacement supersedes, no synthetic days, latest on/before date), holdings quantities, charts and baseline rules.
- Currencies: RUB, USD, EUR, JPY, CNY, GBP, TRY, KZT, BYN, AED; immutable base, reversible display, native currency; Bank of Russia dated rates with manual override; `A × S / T`; offline cached rate age and manual entry; pending/incomplete results; no re-conversion of rounded display values.

**Specification status**: `add-categories`, `add-statement`, `add-accounts`, and `add-currencies` are authored and strict-validated (no code or executed tests); `add-personalization` remains a placeholder. **Required coverage**: A01–A04, A11–A14 plus identical month names across years, refund totals, edit/delete/undo under active filters, provider outage, zero holdings, fractional quantities, missing rates.

**Open decisions**: OQ-012 edit/undo limits.

**Readiness criteria**: four complete delta specs with requirement/scenario mapping; statement rows never mutate account observations; confirmed currency preview facts; keyboard workflow verified; tests planned and later executed with synthetic data only.

## 6. M1c — Planning and summary

**Capabilities**: `add-planning`, `add-budget-summary`.

**Dependencies**: M1b categories, statement, accounts, currencies.

**Deliverables**:

- Planning: month/year navigation including future periods; blank plan, copy previous plan, copy previous actuals as independent snapshots; no unused-limit carryover (Q10); editable allocation percentages inherited from prior month independently of copied amounts; parent/child limit semantics; over-allocation callout; missing limit differs from intentional zero; plan vs actual views, charts, breakdown, shares; automatic closure on first day of next month across year boundaries/reopening; post-close edit warning and recalculation preserving copied plans (Q01); overrun warnings only on Home.
- Budget summary: actual delta = income − expenses; planned delta comparison only; editable destination shares totaling exactly 100%; recommended `max(0, actual delta) × share / 100`; zero on deficit; display suggestions only; reserve accounts individually selectable (Q02); primary and secondary three-closed-month average coverage (Q03); zero denominator "No expenses"; incomplete results for missing data; untracked months excluded.

**Required coverage**: A05–A10 plus zero-denominator, incomplete history, closed-month correction, over-allocation, independent copied plans, missing comparison data.

**Readiness criteria**: complete delta specs and designs; no money transfer or account mutation; deterministic allocation rule verified (displayed total equals distributable); zero/incomplete states observable; tests planned and later executed.

## 7. M1d — Valuation, dashboard, and exchange

**Capabilities**: `add-holdings`, `add-market-data`, `add-dashboard`, `add-data-exchange`.

**Dependencies**: M1a–M1c.

**Deliverables**:

- Holdings: brokerage/crypto positions with instrument identity, dated quantities, native quote currency, price/source/date/valuation; custom assets with manual prices; asset lookup with manual fallback; unit normalization; stale/unsupported price markers; bond convention prerequisite; no trade ledger/cost basis/tax/realized return accounting.
- Market data: optional client-initiated providers (Bank of Russia, MOEX ISS, CoinPaprika); legal/coverage review; no holdings/balances/rows/filenames/credentials transmitted; cache provenance and freshness; timeouts/rate limits/backoff/cancellation; stale/partial flags; crypto roster discrepancy kept visible (primary candidates BTC, ETH, GRAM, USDT, BNB, SOL, XRP, TRX, DOGE; earlier mention of USDC and TON; GRAM not assumed equal to TON).
- Dashboard: fixed layout leading with capital, period change, current-month spending, planning status, attention items and overrun warnings only here; rates/IMOEX/currencies/metals; distinct equity/crypto heatmaps; labels for value/period/source/freshness; keyboard alternatives to color/hover; unavailable feeds degrade explicitly.
- Data exchange: strict prepared XLSX/CSV import (Q13) with template/sample/required columns/encoding/separator/date/decimal/currency/account conventions; preview errors/duplicates; cancellation; no silent partial import; re-import no silent doubling; XLSX export (Q14) with defined sheets, plaintext warning, secrets excluded, formula/macro/link safety, Unicode/malformed/oversize tests.

**Specification status**: `add-holdings` is authored and strict-validated (no code or executed tests); `add-market-data`, `add-dashboard`, and `add-data-exchange` remain placeholders. **Required coverage**: A20, A21 plus fractional quantities, manual prices, zero holdings, unknown instruments, provider outages, malformed import, cancellation, formula-like comments.

**Open decisions**: OQ-009, OQ-010, OQ-011, and shared chart/dashboard accessibility decisions.

**Readiness criteria**: specs complete; provider terms checked before enabling; no fabricated prices/intraday data/zeros; import/export safety tests planned; dashboard accessible without color/hover.

## 8. M1e — Release capabilities

**Capabilities**: `add-personalization` (full five-theme coverage), `add-ai-assistant`, `add-support`, plus cross-platform release checks.

**Dependencies**: M1a–M1d.

**Deliverables**:

- Five complete themes (Light, Dark, Y2K, Premium, Cosmos) with semantic tokens, accessible contrast, non-color cues, reduced motion, fixed layout (Q15, Q16); complete Settings coverage including support reminders.
- AI in M1 (Q18): local LLM endpoint and optional external provider using user key; setup/key provisioning instructions; no shared service key; profile-isolated conversations replacing sidebar with Back; granular field/group permissions enforced in application code; minimal disclosure; show outbound data/provider; untrusted output/imported text; exact before/after previews; explicit confirmation; revalidation and stale/cancelled/cross-profile rejection without mutation (Q17); no silent writes/arbitrary shell/unrestricted files; chat retention and credential storage decisions documented (OQ-013/OQ-014).
- Support in M1 (Q19): optional voluntary contributions; themed non-blocking Home placement; conditional Planning footer only when actual delta positive and higher than previous month's last delta, suppressed if comparison missing; no paid gates; no unsolicited modal/notification/external transmission; disable in Settings with confirmation; never invent payment URL; destination/provider open (OQ-015).
- Cross-platform release checks for Windows, Arch Linux, Ubuntu: native launch/binary smoke, keyboard navigation, all five themes, accessibility, privacy, packaging/signing/identity decisions (OQ-002, OQ-003).

**Required coverage**: A17–A19, A22 plus theme contrast/keyboard checks, support suppression, cross-profile isolation, credential/privacy review.

**Readiness criteria**: all required checks executed and recorded per target; no claim of completion for unrun Linux checks; human review and release authorization separate from Git approvals.

## 9. Post-MVP candidates and exclusions

**Possible later work (not promised for MVP)**: layout customization, theme editor, mobile client, trade ledger and investment performance, additional import adapters.

**Exclusions that must not be reintroduced as promised roadmap items**: welcome page/sidebar/dashboard/etc. at B0; statement transfer type/internal transfers/recurring entries/automatic drafts/receipt photos/split editor; trade ledger/tax/realized returns in MVP holdings; unused-limit carryover; bank transfer or automatic postings from budget summary; idle/OS-lock logout in MVP; universal workbook mapping/ODS/bank import; formula/macro execution on import/export; layout customization/theme editor in MVP; paid gates/subscriptions/unsolicited support modals; mandatory server/hosted account/telemetry/cloud sync/local HTTP backend/central API key/SQL database for portable format; shared developer provider secret; homemade cryptography.

## 10. Open decisions by milestone

| Milestone | Open decisions |
|---|---|
| Pre-release | OQ-001 license; OQ-002 release identity/signing; OQ-003 UI locales |
| M1a | OQ-004 time zone; OQ-005 password policy/KDF; OQ-006 encryption review; OQ-008 backup path portability |
| M1b | OQ-012 edit/undo limits |
| M1c | None additional (Q01–Q03, Q10 resolved) |
| M1d | OQ-009 provider legal/coverage; OQ-010 crypto identities/roster; OQ-011 bond conventions |
| M1e | OQ-013 chat retention/key storage; OQ-014 first AI models/endpoints; OQ-015 donation destination/provider |
| Post-MVP unless confirmed | OQ-007 optional financial-band semantics |

Full descriptions and owners are in [memory/known-issues.md](../memory/known-issues.md). None of these open items justifies suppressing a corresponding specification, and none blocks the B0 blank shell.

## 11. Verification and review gates

- Each milestone must have complete OpenSpec artifacts before implementation is considered ready: `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/<capability>/spec.md`.
- Planned scenarios are not executed tests. Traceability must separate planned from executed evidence.
- Do not report an artifact as completed without verifying existence and substantive content; never record unverified completion in memory.
- Git commit/push/release actions require separate explicit human approval per `openspec/RULES.md`.
