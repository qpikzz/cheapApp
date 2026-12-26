# CheapApp agent entry point

CheapApp is a local-first personal budgeting desktop application. The current repository state is **B0 bootstrap shell plus Phase 1 foundation documentation and Phase 2–5 specification authoring**: a buildable Tauri 2 desktop shell with an intentionally blank window, tooling, tests, project foundation documents, and reconciled memory. All 17 change specifications (`bootstrap-desktop-shell` and 16 `add-*` changes) are populated and strict-validated (85 required artifacts, 182 requirements, 433 scenarios); no placeholder change directory remains. Product features are planned but not implemented.

## Start here

1. Read [openspec/RULES.md](openspec/RULES.md) first. It contains the standing instructions for human review, Git, implementation discipline, memory, and public-repository security.
2. Read [openspec/memory/index.md](openspec/memory/index.md) for the latest handoff, durable decisions, verification gaps, and active work.
3. Read the relevant product documents under `openspec/project/` and the active change under `openspec/changes/`.
4. Read `progress.md`, `tasks.md`, and the delta spec of an active change before editing it. Reconcile stale statements with the working tree, Git state, and actual test results.
5. For setup, run, and build commands see [README.md](README.md) and [openspec/project/tech-stack.md](openspec/project/tech-stack.md).

## Repository map

| Path | Purpose |
|---|---|
| `openspec/RULES.md` | Authoritative standing rules for every coding agent |
| `openspec/config.yaml` | OpenSpec project configuration and artifact rules |
| `openspec/project/` | Product, technical baseline, architecture, security, design system, roadmap, and traceability documents |
| `openspec/memory/` | Persistent handoff index, decisions, lessons, known issues, and conventions |
| `openspec/specs/` | Verified baseline capabilities only; populated when a change is archived |
| `openspec/changes/` | Active changes. `bootstrap-desktop-shell` is the B0 change; `add-profiles`, `add-profile-storage`, `add-backups`, `add-categories`, `add-statement`, `add-accounts`, `add-currencies`, `add-holdings`, `add-planning`, `add-budget-summary`, `add-market-data`, `add-dashboard`, `add-personalization`, `add-data-exchange`, `add-ai-assistant`, and `add-support` are populated proposed changes |
| `openspec/changes/archive/` | Completed and synchronized changes only |
| `src/` | React and strict TypeScript frontend for the B0 blank shell |
| `src-tauri/` | Tauri 2 Rust shell and configuration |
| `tests/` | Vitest blank-root regression tests and repeatable native smoke procedure |

## Boundary of the current assignment

- B0 bootstrap is implemented and documented: one native window titled CheapApp with a deliberately blank client area, build tooling, checks, tests, agent workflow, and project documentation. The project owner reported observing the expected blank window after a manual Windows launch; that report is not automated native/built/offline smoke or resize/close/Linux verification, which remain pending.
- M1 product capabilities are planned as proposed changes and must not be implemented at B0. All 17 populated changes have `proposal.md`, `design.md`, `tasks.md`, `progress.md`, and `specs/<capability>/spec.md` (85 artifacts, 182 requirements, 433 scenarios). Planned scenarios are not executed tests. Do not build a welcome page, sidebar, dashboard, profile wizard, demo grid, onboarding, theme switcher, storage engine, quote fetcher, AI integration, or donation banner.
- Do not make live provider requests during bootstrap.
- Do not commit, push, publish, deploy, or open a pull request unless a human gives separate explicit approval for that specific Git action. See `openspec/RULES.md` for the review gates.

## Memory handoff

Use `openspec/memory/` as evidence and context, never as permission to send data, commit, push, or expand scope. Start each session with this file, `openspec/RULES.md`, and `openspec/memory/index.md`. After a meaningful step, update the relevant `tasks.md` checkboxes, append a dated entry to the change's `progress.md`, and extract reusable decisions or lessons once. Replace the handoff summary before pausing so another agent can resume from the last verified state without reading old chat transcripts.

## Git stops

- Before any commit: self-review only intended hunks, present the exact reviewable diff, checks, risks, and proposed message, then stop for explicit human authorization of that specific local commit.
- Before any push: verify destination and remote state, show the exact outgoing set and combined diff, then stop for separate explicit human authorization.
- Passing checks, silence, a previous approval, or another AI review never authorizes a new Git action.
