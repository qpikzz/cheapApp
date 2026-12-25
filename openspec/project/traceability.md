# CheapApp traceability map

This map inventories capabilities, owner decisions Q01–Q20, cross-capability acceptance examples A01–A22, and B0 scenarios B01–B05. The master specification requires mapping each item to a spec path, requirement, named scenario, status, and future or actual test. **Phase 3 authoring status: nine changes are populated and strict-validated (45 required artifacts); eight changes remain placeholders.** Only mappings in those nine authored `spec.md` files are specified below. Every pending mapping remains explicitly **PENDING**; no planned scenario is an executed test.

## 0. Status legend

| Status | Meaning |
|---|---|
| **Implemented** | Artifact/code exists and was inspected; claims must match actual repository state |
| **Planned** | Documented intent only; not implemented |
| **Specified** | Requirement and named scenario exist in an authored delta spec and pass strict validation; not implemented or tested |
| **Pending** | Required artifact or mapping not yet created; explicitly unresolved |
| **Tested** | An actual test/check ran with recorded result |
| **Blocked** | Cannot proceed in current environment/host |
| **Reviewed** | Human review completed for the stated snapshot |

Current repository statuses:

- Project docs and root docs: **Implemented**.
- B0 blank shell code/tooling/tests: **Implemented/Tested** for typecheck, build, lint, 28 Vitest tests, and Rust fmt/check/clippy on the available Windows host. Automated native smoke B01–B04: **Pending** on every target. The project owner reported manually launching on Windows and observing the expected blank window; this is owner-reported manual observation only, not automated/built/offline/resize/close/Linux verification. Rust test discovery: zero tests.
- Nine populated changes (`bootstrap-desktop-shell`, `add-profiles`, `add-profile-storage`, `add-backups`, `add-categories`, `add-statement`, `add-accounts`, `add-currencies`, `add-holdings`): **Specified** (45 required artifacts; strict validation passed for each and for the global command on all nine). No M1 code or executed M1 tests.
- Eight remaining `add-*` changes (`add-planning`, `add-budget-summary`, `add-market-data`, `add-dashboard`, `add-personalization`, `add-data-exchange`, `add-ai-assistant`, `add-support`): **Pending** placeholders with only `.openspec.yaml` and `README.md`; strict validation reports "no deltas".
- All M1 capabilities: **Planned/Specified as applicable** only; no M1 code or executed tests beyond native-smoke helper fixtures.

## 1. Document and artifact inventory

| Artifact | Expected | Actual status |
|---|---|---|
| `AGENTS.md` | Short entry point | Exists; reconciled with Phase 3 state |
| `README.md` | User overview/setup/build | Exists; reconciled with Phase 3 state |
| `CHANGELOG.md` | Unreleased actual bootstrap changes | Exists; records actual Phase 2–3 authoring |
| `openspec/RULES.md` | Standing rules, verification integrity, public-repository security | Exists |
| `openspec/CheapApp-Master-Spec.md` | Supplied master specification | Present at moved path; root path no longer exists |
| `openspec/CheapApp-Phase-1-Review.md` | Review and Phase 2 handoff | Exists |
| `openspec/config.yaml` | OpenSpec config | Exists |
| `openspec/project/` (7 docs) | Product, stack, architecture, security, design, roadmap, traceability | Exist; reconciled |
| `openspec/memory/` (5 files) | Index, decisions, lessons, known issues, conventions | Exist; reconciled |
| `openspec/specs/` | Verified baseline capabilities only | Empty with `.gitkeep` (correct pre-archive) |
| `openspec/changes/archive/` | Completed/archived changes only | Empty with `.gitkeep` |
| `openspec/changes/bootstrap-desktop-shell/` | Specified | 5 required artifacts exist; strict validation passed; automated native evidence pending |
| `openspec/changes/add-profiles/` | Specified | 5 required artifacts exist; strict validation passed |
| `openspec/changes/add-profile-storage/` | Specified | 5 required artifacts exist; strict validation passed |
| `openspec/changes/add-backups/` | Specified | 5 required artifacts exist; strict validation passed |
| `openspec/changes/add-categories/` | Specified | 5 required artifacts exist; strict validation passed |
| `openspec/changes/add-statement/` | Specified | 5 required artifacts exist; strict validation passed |
| `openspec/changes/add-accounts/` | Specified | 5 required artifacts exist; strict validation passed |
| `openspec/changes/add-currencies/` | Specified | 5 required artifacts exist; strict validation passed |
| `openspec/changes/add-holdings/` | Specified | 5 required artifacts exist; strict validation passed |
| 8 other `openspec/changes/add-*/` | Pending later phases | `.openspec.yaml` and placeholder `README.md` only |
| `tests/native-smoke-lib.mjs`, `tests/native-smoke.mjs`, `tests/native-window.ps1`, `tests/native-smoke-lib.d.mts` | Hardened smoke harness | Exist; 22 fixture tests pass; real automated native launch not run |
| `tests/native/README.md` | Repeatable native procedure | Exists; updated to the hardened harness |

## 2. Capability inventory (17 changes)

| Capability slug | Change directory | Spec path | Milestone | Owner decisions | Acceptance examples | Spec status |
|---|---|---|---|---|---|---|
| `desktop-shell` | `bootstrap-desktop-shell` | `openspec/changes/bootstrap-desktop-shell/specs/desktop-shell/spec.md` | B0 | Q20 | B01–B05 | **Specified; owner-reported manual Windows observation; automated native evidence pending** |
| `profiles` | `add-profiles` | `openspec/changes/add-profiles/specs/profiles/spec.md` | M1a | Q12 | A15, A18 | **Specified; not implemented** |
| `profile-storage` | `add-profile-storage` | `openspec/changes/add-profile-storage/specs/profile-storage/spec.md` | M1a | — | A15 | **Specified; not implemented** |
| `backups` | `add-backups` | `openspec/changes/add-backups/specs/backups/spec.md` | M1a | Q11 | A15, A16 | **Specified; not implemented** |
| `categories` | `add-categories` | `openspec/changes/add-categories/specs/categories/spec.md` | M1b | Q04, Q05 | A14 | **Specified; not implemented** |
| `statement` | `add-statement` | `openspec/changes/add-statement/specs/statement/spec.md` | M1b | Q09 | A01, A04, A11, A12 | **Specified; not implemented** |
| `accounts` | `add-accounts` | `openspec/changes/add-accounts/specs/accounts/spec.md` | M1b | Q08 | A01–A03, A11, A13, A21 | **Specified; not implemented** |
| `holdings` | `add-holdings` | `openspec/changes/add-holdings/specs/holdings/spec.md` | M1d | Q06, Q07 | A21 | **Specified; not implemented** |
| `currencies` | `add-currencies` | `openspec/changes/add-currencies/specs/currencies/spec.md` | M1b | Binding model §7.08 (DEC-004, DEC-012) | A11, A12 | **Specified; not implemented** |
| `planning` | `add-planning` | `openspec/changes/add-planning/specs/planning/spec.md` | M1c | Q01, Q10 | A07–A09 | **PENDING — placeholder** |
| `budget-summary` | `add-budget-summary` | `openspec/changes/add-budget-summary/specs/budget-summary/spec.md` | M1c | Q02, Q03 | A05, A06, A10 | **PENDING — placeholder** |
| `market-data` | `add-market-data` | `openspec/changes/add-market-data/specs/market-data/spec.md` | M1d | (none; §7.11) | A21 | **PENDING — placeholder** |
| `dashboard` | `add-dashboard` | `openspec/changes/add-dashboard/specs/dashboard/spec.md` | M1d | — | A08, A21 | **PENDING — placeholder** |
| `personalization` | `add-personalization` | `openspec/changes/add-personalization/specs/personalization/spec.md` | M1a foundation + M1e completion | Q15, Q16 | A22 | **PENDING — placeholder** |
| `data-exchange` | `add-data-exchange` | `openspec/changes/add-data-exchange/specs/data-exchange/spec.md` | M1d | Q13, Q14 | A20 | **PENDING — placeholder** |
| `ai-assistant` | `add-ai-assistant` | `openspec/changes/add-ai-assistant/specs/ai-assistant/spec.md` | M1e | Q17, Q18 | A17, A18 | **PENDING — placeholder** |
| `support` | `add-support` | `openspec/changes/add-support/specs/support/spec.md` | M1e | Q19 | A19 | **PENDING — placeholder** |

## 3. Owner decisions Q01–Q20

| ID | Binding outcome | Owning change / spec | Requirement title | Named scenario | Status / evidence |
|---|---|---|---|---|---|
| Q01 | Warn before closed-month edits and recalculate. | `add-planning` (pending) | **PENDING** | **PENDING** | Planned only |
| Q02 | Reserve accounts individually selectable. | `add-budget-summary` (pending) | **PENDING** | **PENDING** | Planned only |
| Q03 | Three closed-month average; handle zero expenses. | `add-budget-summary` (pending) | **PENDING** | **PENDING** | Planned only |
| Q04 | Start with 3–4 categories and 3–4 children each. | `add-categories` | Minimal editable starter set | New profile receives the proposed starter categories | **Specified; strict validation passed; planned only** |
| Q05 | Archive referenced categories to preserve history. | `add-categories` | Reference-safe archival and removal | Referenced category removal archives instead of deleting | **Specified; strict validation passed; planned only** |
| Q06 | Holdings, current valuation, capital history only. | `add-holdings` | Exact valuation and exclusion from income | Revaluation updates capital without income | **Specified; strict validation passed; planned only** |
| Q07 | Custom assets with manual prices allowed. | `add-holdings` | Supported assets and custom fallback | Custom asset works with manual price | **Specified; strict validation passed; planned only** |
| Q08 | Subtract actual credit debt once; exclude available limits. | `add-accounts` | Credit debt and excluded limits | A13 net worth subtracts debt once and excludes the limit | **Specified; strict validation passed; planned only** |
| Q09 | No recurring entries or automated drafts. | `add-statement` | No automatic statement entries | Q09 reopen and time passage create no drafts | **Specified; strict validation passed; planned only** |
| Q10 | No unused-limit carryover. | `add-planning` (pending) | **PENDING** | **PENDING** | Planned only |
| Q11 | Monthly encrypted backups, three-month retention, configurable off. | `add-backups` | Encrypted monthly automatic backups; Offline gaps create only the current snapshot; Three calendar month retention; Verify before pruning and preserve on failure; Disabled backup behavior | First safe checkpoint of a month creates one backup; Session spanning month-end creates the new month backup; A16 four monthly saves keep the latest three automatic copies; Disabling backups stops creation and pruning | **Specified; strict validation passed; planned only** |
| Q12 | Manual logout and logout on close; no idle or OS-lock logout. | `add-profiles` | Independent profile lifecycle; Reauthentication and session end | Manual exit closes access; Application close ends access; Idle time and OS lock do not trigger logout | **Specified; strict validation passed; planned only** |
| Q13 | Prepared XLSX and CSV import only. | `add-data-exchange` (pending) | **PENDING** | **PENDING** | Planned only |
| Q14 | Human-readable XLSX export. | `add-data-exchange` (pending) | **PENDING** | **PENDING** | Planned only |
| Q15 | Fixed MVP layout; themes change styling. | `add-personalization` (pending) | **PENDING** | **PENDING** | Planned only |
| Q16 | Ship all five themes together. | `add-personalization` (pending) | **PENDING** | **PENDING** | Planned only |
| Q17 | AI analysis and previewed edits only with confirmation. | `add-ai-assistant` (pending) | **PENDING** | **PENDING** | Planned only |
| Q18 | AI belongs to M1. | `add-ai-assistant` (pending) | **PENDING** | **PENDING** | Planned only |
| Q19 | Voluntary support belongs to M1 from launch. | `add-support` (pending) | **PENDING** | **PENDING** | Planned only |
| Q20 | Windows and Linux, Arch and Ubuntu priority. | `bootstrap-desktop-shell` | Native desktop window; Per-target native evidence; Mode-separated private evidence; Isolated state and honest offline claims | B01 development launch opens one blank window; B03 built binary opens without the development server; Windows host evidence is recorded separately; Unavailable Linux hosts remain pending | **Specified; strict validation passed; owner-reported manual Windows observation only; automated native smoke not run, Linux not run** |

## 4. Acceptance examples A01–A22

All examples are product checks from the master specification. "Specified" means a named scenario exists in an authored delta spec; it does not mean implemented or executed.

| ID | Setup and observable result (summary) | Owning change | Named scenario mapping | Actual test evidence | Status |
|---|---|---|---|---|---|
| A01 | Linked expense does not change manual account balance. | `add-statement`, `add-accounts` | `statement`: Account reference independence / A01 linked expense leaves the manual balance unchanged; `accounts`: Statement and balance independence / A01 linked expense leaves the manual balance unchanged | None | **Specified; not implemented/tested** |
| A02 | Same-day correction keeps one observation. | `add-accounts` | One monetary observation per calendar day / A02 same-day correction replaces the prior observation | None | **Specified; not implemented/tested** |
| A03 | Inserted dated observation corrects derived interval. | `add-accounts` | On-or-before lookup and interval recomputation / A03 backdated observation corrects the derived interval | None | **Specified; not implemented/tested** |
| A04 | Refund remains separate income row. | `add-statement` | Refunds and mixed purchases / A04 refund is separate income on its date | None | **Specified; not implemented/tested** |
| A05 | Allocation percentages recommend amounts without transfers. | `add-budget-summary` (pending) | **PENDING** | None | Planned |
| A06 | Deficit zeroes recommendations; 99% draft cannot finalize. | `add-budget-summary` (pending) | **PENDING** | None | Planned |
| A07 | Parent/child unused limit does not carry over. | `add-planning` (pending) | **PENDING** | None | Planned |
| A08 | Overrun warning appears only on Home. | `add-planning`, `add-dashboard` (pending) | **PENDING** | None | Planned |
| A09 | Closed-month correction refreshes totals; later copied plan stays independent. | `add-planning` (pending) | **PENDING** | None | Planned |
| A10 | Reserve coverage uses selected accounts and three closed months; zero denominator explicit. | `add-budget-summary` (pending) | **PENDING** | None | Planned |
| A11 | Currency revaluation preserves historical expense and excludes change from income. | `add-statement`, `add-accounts`, `add-currencies` | `statement`: Currency preview and stored conversion facts / A11 historical expense keeps dated conversion facts; `accounts`: Dated valuation and incomplete inputs / A11 account revaluation stays out of income; `currencies`: Cross-currency account and holding valuation / A11 revaluation preserves expense and excludes gain from income | None | **Specified; not implemented/tested** |
| A12 | Display currency round-trip does not rewrite stored values. | `add-currencies`, `add-statement` | `currencies`: Reversible display-currency round-trip / A12 display round-trip preserves original values; Official rates and manual overrides / A12 offline manual-rated transaction retains its facts; `statement`: Currency preview and stored conversion facts / A12 offline manual rate is retained after display round-trip | None | **Specified; not implemented/tested** |
| A13 | Net worth subtracts credit debt once and excludes limits. | `add-accounts` | Credit debt and excluded limits / A13 net worth subtracts debt once and excludes the limit | None | **Specified; not implemented/tested** |
| A14 | Rename/archive category keeps history bound to stable ID. | `add-categories` | Reference-safe archival and removal / A14 rename and archive preserve historical identity | None | **Specified; not implemented/tested** |
| A15 | Moved profile opens under other OS; password rotation; restore earlier backup separately; wrong credentials overwrite nothing. | `add-profiles`, `add-profile-storage`, `add-backups` | `profiles`: A15 copied profile opens on another OS; `profile-storage`: Older backup keeps its password; `backups`: A15 earlier backup opens with its original password; Failed restore leaves current profile intact | None | **Specified (partial coverage); not implemented/tested** |
| A16 | Four monthly saves plus manual backup: latest three automatic remain; manual survives; failed replacement never prunes last good. | `add-backups` | A16 four monthly saves keep the latest three automatic copies; Manual copy is never deleted; Failed replacement never prunes the last good backup | None | **Specified; not implemented/tested** |
| A17 | AI cannot access denied comments; rejected edit mutates nothing. | `add-ai-assistant` (pending) | **PENDING** | None | Planned |
| A18 | Profile switch isolates in-flight AI/quote work and conversations. | `add-profiles`, `add-ai-assistant`, `add-market-data` (latter two pending) | `profiles`: A18 in-flight request cannot cross a profile switch; Late responses are rejected after switch | None | **Specified (profile side only); other owners pending** |
| A19 | Support banner eligibility and disabling all reminders. | `add-support` (pending) | **PENDING** | None | Planned |
| A20 | Import preview cancellation and plaintext-warning export. | `add-data-exchange` (pending) | **PENDING** | None | Planned |
| A21 | Offline/unavailable quote marks capital incomplete without synthetic zero. | `add-holdings`, `add-accounts`, `add-market-data`, `add-dashboard` (latter two pending) | `holdings`: Stale, missing, or unsupported valuation completeness / A21 no usable quote marks capital incomplete; `accounts`: Dated valuation and incomplete inputs / A21 inaccessible holding price leaves capital incomplete | None | **Specified (accounts/holdings partial); market-data/dashboard pending; not implemented/tested** |
| A22 | Five-theme keyboard navigation keeps content readable. | `add-personalization`, `design-system` (pending) | **PENDING** | None | Planned |

## 5. B0 requirements and scenarios B01–B05

Target spec: `openspec/changes/bootstrap-desktop-shell/specs/desktop-shell/spec.md`.

| ID | Trigger | Expected observation | Requirement / named scenario | Implementation evidence | Actual verification evidence | Status |
|---|---|---|---|---|---|---|
| B01 | Launch documented desktop command after setup. | One native CheapApp window; local document loads; React mounts empty main element. | Native desktop window / B01 development launch opens one blank window | Shell implemented; harness implemented | Owner reported manual Windows launch and blank-window observation; automated native launch NOT RUN | **Specified; owner-reported manual observation only; automated native NOT RUN** |
| B02 | Resize, minimize, restore. | Neutral background fills client area; no scrolling or feature UI. | Native desktop window / B02 resize minimize and restore keep the shell usable; Intentional blank client area / Resized and restored render remains blank | CSS/window config implemented; window helper implemented | Native action NOT RUN; blank-root DOM tests pass | **Specified; native NOT RUN** |
| B03 | Start built binary without dev server or internet. | Local assets load; same blank window opens. | Native desktop window / B03 built binary opens without the development server | Build config implemented; harness checks Vite port closed | Built-binary native run NOT RUN; frontend build passed | **Specified; native NOT RUN** |
| B04 | Close the only window. | App exits normally; no hidden process; no profile written. | Native close and cleanup / B04 closing the only window exits cleanly; Abnormal native termination fails verification | Shell implemented; exit/process guards implemented | Native close NOT RUN; helper exit fixtures pass | **Specified; native NOT RUN** |
| B05 | Run blank-root suite with missing mount or visible child fixture. | Failed rendering/visible content distinguished from intentional blankness. | Root-mount regression coverage / B05 B0 regression suite rejects visible or missing roots | Test suite implemented | `npm test` passes blank-root tests (6) within 28 total | **Implemented/Tested; spec specified** |

Review-correction fixture coverage (not native evidence): owned target rejection/selection, occupied port, misleading path, ambiguity, process ownership, exit success/failure/timeout/signal/spawn error, mode-separated reports, repository-output refusal, isolated state, Vite-stopped built guard. These pass under Vitest on Windows with synthetic fixtures; they do not prove native launch, offline startup, or Linux behavior. Owner-reported manual Windows blank-window observation is recorded as manual evidence only; automated built/offline/resize/close evidence is absent.

## 6. Summary of unresolved mappings

| Area | Expected | Present | Pending/unresolved |
|---|---|---|---|
| Project documents | 7 | 7 | None |
| Memory documents | 5 | 5 | Reconciled |
| Root README/CHANGELOG/AGENTS | 3 | 3 | Reconciled |
| Change directories | 17 | 9 populated, 8 placeholders | 8 × (proposal, design, tasks, progress, spec) pending |
| Populated change artifacts | 45 | 45 | None; 9/9 changes strict-validated |
| Owner decisions Q01–Q20 | 20 | 20 inventoried; 9 mapped (Q04–Q09, Q11, Q12, Q20) | 11 requirement/scenario mappings pending; mapped decisions specified but unexecuted |
| Acceptance examples A01–A22 | 22 | 12 mapped: A01–A04, A11–A14, A15, A16, A18, A21 (A15, A18, A21 partial); B05 tested | Remaining examples and all mapped acceptance executed tests pending; A15/A18/A21 cross-owner partial |
| B0 scenarios B01–B05 | 5 | All 5 specified in `desktop-shell` | B01–B04 automated native evidence pending on every host; owner-reported manual Windows observation only; B05 test passed |
| Baseline specs `openspec/specs/` | 0 until archive | 0 | Correct pre-archive |

Do not treat any **PENDING** cell as complete. Update this table only after the referenced spec or test actually exists and is verified.
