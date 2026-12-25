# CheapApp traceability map

This map inventories capabilities, owner decisions Q01–Q20, cross-capability acceptance examples A01–A22, and B0 scenarios B01–B05. The master specification requires mapping each item to a spec path, requirement, named scenario, status, and future or actual test. **Phase 1 status: the change specifications do not yet exist.** Every requirement/scenario mapping below is therefore explicitly **PENDING** until later phases create the corresponding `spec.md` files. No pending item is a completed specification or an executed test.

## 0. Status legend

| Status | Meaning |
|---|---|
| **Implemented** | Artifact/code exists and was inspected; claims must match actual repository state |
| **Planned** | Documented intent only; not implemented |
| **Pending** | Required artifact or mapping not yet created; explicitly unresolved |
| **Tested** | An actual test/check ran with recorded result |
| **Blocked** | Cannot proceed in current environment/host |
| **Reviewed** | Human review completed for the stated snapshot |

Current repository statuses relevant to this map:

- Phase 1 project docs: **Implemented** (`README.md`, `CHANGELOG.md`, 7 docs under `openspec/project/`).
- B0 blank shell code/tooling/tests: **Implemented/Tested** (typecheck, 6 Vitest DOM tests, build, cargo fmt/check/clippy); lint fixed and rerun; native smoke B01–B04 **Pending** for all targets (not run/recorded in Phase 1; Linux hosts unavailable).
- All 17 change spec sets (`bootstrap-desktop-shell` + 16 `add-*`): **Pending** — only placeholder `README.md` and `.openspec.yaml` exist.
- All M1 capabilities: **Planned** only; no code, no executed tests.

## 1. Document and artifact inventory

| Artifact | Expected | Actual status |
|---|---|---|
| `AGENTS.md` | Short entry point | Exists; links now valid; status wording corrected in Phase 1 |
| `README.md` | User overview/setup/build | Created Phase 1 |
| `CHANGELOG.md` | Unreleased actual bootstrap changes | Created Phase 1 |
| `openspec/config.yaml` | OpenSpec config | Exists |
| `openspec/RULES.md` | Standing rules + verification rule | Exists; verification rule added Phase 1 |
| `openspec/project/product.md` | Product spec | Created Phase 1 |
| `openspec/project/tech-stack.md` | Actual stack/commands | Created Phase 1 |
| `openspec/project/architecture.md` | Architecture + diagrams | Created Phase 1 |
| `openspec/project/security.md` | Security/threat model | Created Phase 1 |
| `openspec/project/design-system.md` | Design system + five themes | Created Phase 1 |
| `openspec/project/roadmap.md` | B0/M1 slices | Created Phase 1 |
| `openspec/project/traceability.md` | This map | Created Phase 1 |
| `openspec/memory/index.md` | Handoff/links | Reconciled Phase 1 |
| `openspec/memory/decisions.md` | DEC IDs | Reconciled Phase 1 |
| `openspec/memory/lessons.md` | Lessons | Reconciled Phase 1 |
| `openspec/memory/known-issues.md` | Gaps/open questions | Reconciled Phase 1 |
| `openspec/memory/conventions.md` | Conventions | Reconciled Phase 1 |
| `openspec/specs/` | Verified baseline capabilities only | Empty with `.gitkeep` (allowed pre-archive) |
| `openspec/changes/archive/` | Completed/archived changes only | Empty with `.gitkeep` |
| `openspec/changes/bootstrap-desktop-shell/specs/desktop-shell/spec.md` | B0 delta spec | **PENDING — missing** |
| `openspec/changes/add-<capability>/specs/<capability>/spec.md` (16) | Proposed M1 delta specs | **PENDING — all 16 missing** |
| Each change `proposal.md`, `design.md`, `tasks.md`, `progress.md` | 17 × 4 files | **PENDING — none exist** |

## 2. Capability inventory (17 changes)

All change directories exist with `.openspec.yaml` and a placeholder `README.md` only. Status column reflects artifact reality, not intent.

| Capability slug | Change directory | Planned spec path | Milestone | Owner decisions | Acceptance examples | Current spec status |
|---|---|---|---|---|---|---|
| `desktop-shell` | `bootstrap-desktop-shell` | `openspec/changes/bootstrap-desktop-shell/specs/desktop-shell/spec.md` | B0 | Q20 | B01–B05 | **PENDING (missing)** |
| `profiles` | `add-profiles` | `openspec/changes/add-profiles/specs/profiles/spec.md` | M1a | Q12 | A15, A18 | **PENDING (missing)** |
| `profile-storage` | `add-profile-storage` | `openspec/changes/add-profile-storage/specs/profile-storage/spec.md` | M1a | — | A15 | **PENDING (missing)** |
| `backups` | `add-backups` | `openspec/changes/add-backups/specs/backups/spec.md` | M1a | Q11 | A16 | **PENDING (missing)** |
| `categories` | `add-categories` | `openspec/changes/add-categories/specs/categories/spec.md` | M1b | Q04, Q05 | A14 | **PENDING (missing)** |
| `statement` | `add-statement` | `openspec/changes/add-statement/specs/statement/spec.md` | M1b | Q09 | A01, A04 | **PENDING (missing)** |
| `accounts` | `add-accounts` | `openspec/changes/add-accounts/specs/accounts/spec.md` | M1b | Q08 | A01–A03, A13 | **PENDING (missing)** |
| `holdings` | `add-holdings` | `openspec/changes/add-holdings/specs/holdings/spec.md` | M1d | Q06, Q07 | A21 | **PENDING (missing)** |
| `currencies` | `add-currencies` | `openspec/changes/add-currencies/specs/currencies/spec.md` | M1b | — (binding model in §7.08; see DEC-004) | A11, A12 | **PENDING (missing)** |
| `planning` | `add-planning` | `openspec/changes/add-planning/specs/planning/spec.md` | M1c | Q01, Q10 | A07–A09 | **PENDING (missing)** |
| `budget-summary` | `add-budget-summary` | `openspec/changes/add-budget-summary/specs/budget-summary/spec.md` | M1c | Q02, Q03 | A05, A06, A10 | **PENDING (missing)** |
| `market-data` | `add-market-data` | `openspec/changes/add-market-data/specs/market-data/spec.md` | M1d | — | A21 | **PENDING (missing)** |
| `dashboard` | `add-dashboard` | `openspec/changes/add-dashboard/specs/dashboard/spec.md` | M1d | — | A08, A21 | **PENDING (missing)** |
| `personalization` | `add-personalization` | `openspec/changes/add-personalization/specs/personalization/spec.md` | M1a foundation + M1e completion | Q15, Q16 | A22 | **PENDING (missing)** |
| `data-exchange` | `add-data-exchange` | `openspec/changes/add-data-exchange/specs/data-exchange/spec.md` | M1d | Q13, Q14 | A20 | **PENDING (missing)** |
| `ai-assistant` | `add-ai-assistant` | `openspec/changes/add-ai-assistant/specs/ai-assistant/spec.md` | M1e | Q17, Q18 | A17, A18 | **PENDING (missing)** |
| `support` | `add-support` | `openspec/changes/add-support/specs/support/spec.md` | M1e | Q19 | A19 | **PENDING (missing)** |

## 3. Owner decisions Q01–Q20

All 20 binding decisions are copied here. Requirement title, named scenario, spec path, and test mapping are **PENDING** until the owning change's `spec.md` is created. No requirement/scenario is claimed to exist yet.

| ID | Binding outcome | Primary capability | Planned spec path | Requirement title | Named scenario | Verification status / future test |
|---|---|---|---|---|---|---|
| Q01 | Warn before closed-month edits and recalculate. | `planning` | `openspec/changes/add-planning/specs/planning/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A09) |
| Q02 | Reserve accounts are individually selectable independently from total capital. | `budget-summary` | `openspec/changes/add-budget-summary/specs/budget-summary/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A10) |
| Q03 | Average uses three closed months. Handle zero expenses explicitly. | `budget-summary` | `openspec/changes/add-budget-summary/specs/budget-summary/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A10) |
| Q04 | Start small with 3–4 editable categories and 3–4 children each. | `categories` | `openspec/changes/add-categories/specs/categories/spec.md` | **PENDING** | **PENDING** | Planned; no test yet |
| Q05 | Archive referenced categories to preserve history. | `categories` | `openspec/changes/add-categories/specs/categories/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A14) |
| Q06 | Holdings, current valuation and capital history only. | `holdings` | `openspec/changes/add-holdings/specs/holdings/spec.md` | **PENDING** | **PENDING** | Planned; no test yet |
| Q07 | Custom assets with manual prices are allowed. | `holdings` | `openspec/changes/add-holdings/specs/holdings/spec.md` | **PENDING** | **PENDING** | Planned; no test yet |
| Q08 | Subtract actual credit debt once and exclude available limits. | `accounts` | `openspec/changes/add-accounts/specs/accounts/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A13) |
| Q09 | No recurring entries or automated drafts. Salaries, rents and subscriptions can change. | `statement` | `openspec/changes/add-statement/specs/statement/spec.md` | **PENDING** | **PENDING** | Planned; no test yet |
| Q10 | No unused-limit carryover. The delta already reflects savings. | `planning` | `openspec/changes/add-planning/specs/planning/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A07) |
| Q11 | Monthly encrypted backups, three-month retention, configurable off. | `backups` | `openspec/changes/add-backups/specs/backups/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A16) |
| Q12 | Manual logout and logout on close. No idle or OS-lock automatic logout. | `profiles` | `openspec/changes/add-profiles/specs/profiles/spec.md` | **PENDING** | **PENDING** | Planned; no test yet |
| Q13 | Settings imports prepared XLSX and CSV only. No universal mapping or direct ODS import. | `data-exchange` | `openspec/changes/add-data-exchange/specs/data-exchange/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A20) |
| Q14 | XLSX export. | `data-exchange` | `openspec/changes/add-data-exchange/specs/data-exchange/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A20) |
| Q15 | Fixed MVP layout. Visual styling through themes. | `personalization` | `openspec/changes/add-personalization/specs/personalization/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A22) |
| Q16 | Ship all five themes together. | `personalization` | `openspec/changes/add-personalization/specs/personalization/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A22) |
| Q17 | AI analysis and previewed edits only with confirmation. | `ai-assistant` | `openspec/changes/add-ai-assistant/specs/ai-assistant/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A17) |
| Q18 | AI belongs to M1. | `ai-assistant` | `openspec/changes/add-ai-assistant/specs/ai-assistant/spec.md` | **PENDING** | **PENDING** | Planned; no test yet |
| Q19 | Voluntary support belongs to M1 from launch. | `support` | `openspec/changes/add-support/specs/support/spec.md` | **PENDING** | **PENDING** | Planned; no test yet (A19) |
| Q20 | Windows and Linux with Arch and Ubuntu priority. | `desktop-shell` | `openspec/changes/bootstrap-desktop-shell/specs/desktop-shell/spec.md` | **PENDING** | **PENDING** | Planned; no B0 spec yet; Windows host checks run, Linux pending |

Durable rationale entries live in `openspec/memory/decisions.md` (DEC-001–DEC-011). Scenario IDs referenced in the "future test" column are planned examples only, not executed evidence.

## 4. Acceptance examples A01–A22

All examples are future product checks from the master specification, not evidence of implemented M1 behavior. Owning changes and target named scenarios are **PENDING** because those change specs do not exist yet.

| ID | Synthetic setup and observable result (summary) | Owning capability / change | Named scenario target | Actual test evidence | Status |
|---|---|---|---|---|---|
| A01 | Linked expense 500 against manual balance 10,000: expense total +500; balance stays 10,000. | `statement`, `accounts` (`add-statement`, `add-accounts`) | **PENDING** | None | Planned |
| A02 | Correct 100,000 to 10,000 same day; no tomorrow observation: one observation 10,000; no artificial loss/row. | `accounts` (`add-accounts`) | **PENDING** | None | Planned |
| A03 | Day 1 balance 10, day 5 balance 40; insert 20 day 3: day 2 reads 10, day 4 reads 20, day 5 reads 40; no inferred entries. | `accounts` (`add-accounts`) | **PENDING** | None | Planned |
| A04 | Shoes 5,000 and refund next month: original expense stays; refund is income on refund date. | `statement` (`add-statement`) | **PENDING** | None | Planned |
| A05 | Income 50,000, expenses 38,000, allocation 35/25/20/0/10/10: recommend 4,200/3,000/2,400/0/1,200/1,200; no transfers. | `budget-summary` (`add-budget-summary`) | **PENDING** | None | Planned |
| A06 | Expenses exceed income despite positive plan: all top-ups zero; 99% draft cannot finalize. | `budget-summary` (`add-budget-summary`) | **PENDING** | None | Planned |
| A07 | Food limit 10,000 with children 4,000/3,000/1,000; spend 8,000: parent 10,000, unallocated 2,000, no carryover. | `planning` (`add-planning`) | **PENDING** | None | Planned |
| A08 | Spend 6,000 on 5,000 plan: expense remains valid; overrun warning only on Home. | `planning`, `dashboard` (`add-planning`, `add-dashboard`) | **PENDING** | None | Planned |
| A09 | Close January on February 1; correct January after warning: January totals refresh; February copied plan remains independent. | `planning` (`add-planning`) | **PENDING** | None | Planned |
| A10 | Reserve 120,000; closed expenses 30,000/40,000/50,000; select last month: primary 2.4 months, secondary 3 months; zero denominator shows "No expenses". | `budget-summary` (`add-budget-summary`) | **PENDING** | None | Planned |
| A11 | RUB base; buy USD 100 at RUB 90; USD 1,000 account revalues at RUB 95: historical expense stays RUB 9,000; account becomes RUB 95,000; RUB 5,000 change absent from income. | `currencies`, `accounts` (`add-currencies`, `add-accounts`) | **PENDING** | None | Planned |
| A12 | Base→display→base, then offline manually rated transaction: original values unchanged; new row retains manual rate and effective date. | `currencies` (`add-currencies`) | **PENDING** | None | Planned |
| A13 | Assets 100,000, debt 12,000, credit limit 80,000: net worth 88,000; no limit inclusion or double subtraction. | `accounts` (`add-accounts`) | **PENDING** | None | Planned |
| A14 | Rename referenced subcategory, archive it, create another with same label: historical totals remain bound to original ID. | `categories` (`add-categories`) | **PENDING** | None | Planned |
| A15 | Move closed Windows profile to Linux; change password and restore earlier backup separately: new password opens current; original password opens earlier copy; wrong credentials overwrite nothing. | `profiles`, `profile-storage` (`add-profiles`, `add-profile-storage`) | **PENDING** | None | Planned |
| A16 | Four consecutive monthly saves plus unrelated manual backup: latest three monthly automatic copies remain; manual copy survives; failed replacement never prunes last good backup. | `backups` (`add-backups`) | **PENDING** | None | Planned |
| A17 | Deny AI access to transaction comments; reject an edit: synthetic outbound request lacks comments; no account/transaction mutation. | `ai-assistant` (`add-ai-assistant`) | **PENDING** | None | Planned |
| A18 | Switch profiles while proposal or quote request in flight: no previous-profile mutation or private conversation in new profile. | `ai-assistant`, `profiles`, `market-data` (`add-ai-assistant`, `add-profiles`, `add-market-data`) | **PENDING** | None | Planned |
| A19 | Current actual delta 500 after 200; disable support reminders: conditional planning banner was eligible; all reminders disappear after confirmation. | `support` (`add-support`) | **PENDING** | None | Planned |
| A20 | Import malformed row, cancel preview, export valid data: cancellation leaves state unchanged; export excludes secrets and warns about plaintext. | `data-exchange` (`add-data-exchange`) | **PENDING** | None | Planned |
| A21 | Disable network with no usable quote for a holding: other features usable; incomplete capital marked; no synthetic zero price. | `holdings`, `market-data`, `dashboard` (`add-holdings`, `add-market-data`, `add-dashboard`) | **PENDING** | None | Planned |
| A22 | Switch all five themes and navigate Statement by keyboard only: no displaced blocks; focus, negative values, warnings remain readable. | `personalization`, `design-system` (`add-personalization`) | **PENDING** | None | Planned |

## 5. B0 requirements and scenarios B01–B05

Target spec file: `openspec/changes/bootstrap-desktop-shell/specs/desktop-shell/spec.md` (**PENDING — missing**). Q20 is associated with this change and mapped in section 3. B0 implementation exists as code/tests, but scenario specifications are pending and native verification must be recorded per target.

| ID | Trigger | Expected observation | Target requirement/scenario | Implementation status | Actual verification evidence | Status |
|---|---|---|---|---|---|---|
| B01 | Launch documented desktop command after setup. | One native CheapApp window; local document loads; React mounts empty main element. | **PENDING** | Shell code/config implemented | Build/tests pass; native launch evidence not recorded in Phase 1 audit; progress log pending | **Pending spec + native evidence** |
| B02 | Resize client area, minimize and restore. | Neutral background fills client area; no scrolling, template content, or feature UI. | **PENDING** | CSS/window config implemented | Manual native checklist exists; run evidence pending in progress log | **Pending spec + native evidence** |
| B03 | Start built binary without dev server or internet. | Local assets load; same blank window opens. | **PENDING** | Build config implemented | Native built-binary evidence not recorded in Phase 1 audit | **Pending spec + native evidence** |
| B04 | Close the only window. | App exits normally; no user profile written; no hidden process. | **PENDING** | Shell implemented | Native close evidence not recorded in Phase 1 audit | **Pending spec + native evidence** |
| B05 | Run blank-root test with missing mount or visible child fixture. | Assertion distinguishes failed rendering/visible starter content from intentional blankness. | **PENDING** | Test suite implemented | `npm test`: 6 tests passed (missing mount, visible child, visible text, missing `#root`, empty main, no starter content) | **Implemented/Tested (test); spec pending** |

## 6. Summary of unresolved mappings

| Area | Expected | Present | Pending/unresolved |
|---|---|---|---|
| Project documents | 7 | 7 | None (all created Phase 1) |
| Memory documents | 5 | 5 | Reconciled Phase 1 |
| Root README/CHANGELOG | 2 | 2 | Created Phase 1 |
| Change directories | 17 | 17 placeholder dirs | 17 delta specs, 17 proposals, 17 designs, 17 task lists, 17 progress logs pending |
| Owner decisions Q01–Q20 | 20 | 20 mapped to capability | 20 requirement/scenario spec mappings pending |
| Acceptance examples A01–A22 | 22 | 22 mapped to capability | 22 named scenario mappings pending; 22 executed tests absent |
| B0 scenarios B01–B05 | 5 | 5 mapped | 5 spec mappings pending; B05 test implemented/passed; native evidence for B01–B04 pending per host |
| Baseline specs `openspec/specs/` | 0 until archive | 0 | Correct for pre-archive state |

Do not treat any **PENDING** cell as complete. Update this table only after the referenced spec or test actually exists and is verified.
