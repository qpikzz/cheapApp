# CheapApp standing instructions for every coding agent

These rules apply to every task, including documentation-only work. `AGENTS.md` is the short entry point; this file is authoritative.

## 1. Human review and Git

### Start of work

- In a Git repository, start with `git status --short --branch`, `git diff`, and `git diff --cached`. Account for untracked and binary files. Do not rely on ordinary diffs alone: untracked files and binary changes can be invisible there.
- Inspect existing instructions, manifests, lockfiles, and the current OpenSpec layout before changing files.
- Do not initialize Git, add remotes, or switch branches without an explicit request.
- Preserve other people's local edits, staged changes, unrelated files, existing instructions, and input documents. If work overlaps and cannot be isolated, explain the collision and request a decision.
- In this bootstrap assignment leave all edits unstaged. Include safely reviewable content of new files in the review package because an ordinary diff can omit untracked files.

### Before every commit

1. Self-review only intended hunks. Check for secrets, unintended changes, accidental deletions, generated dependency trees, local profiles, private logs, and local absolute paths.
2. Present to a human:
   - current branch and base HEAD, or clearly state the unborn branch state;
   - file list, including new and binary files;
   - full exact reviewable diff (for binaries, describe the review method);
   - tests and checks run with their actual outcomes;
   - checks not run and why;
   - known risks and the proposed commit message.
3. Ask the human to review and explicitly authorize that specific local commit. Stop.
4. If authorized, stage only approved hunks as needed and compare the exact staged content, branch, and HEAD with the approved snapshot. If anything material changed, show the revised diff and obtain fresh review.
5. Commit only the approved snapshot, verify the commit, report its hash, and stop.

### Before every push

1. Verify the destination and current remote state.
2. Show the sanitized remote address, source and target branches, all outgoing hashes and messages including those from previous sessions, the combined diff, checks performed, and known consequences such as deployments. For a new branch, show its creation point and comparison base.
3. Request separate explicit human review and push approval. Stop.
4. Recheck destination, remote tip, and the exact outgoing set before pushing only the approved ref. If anything differs, repeat the review.
5. Verify the remote result and report the pushed hash.

### Authority limits

- A request to build, passing checks, silence, a previous approval, or another AI review never authorizes a new Git action.
- Approval for a commit never authorizes a push. Approval for one push never authorizes a later push.
- Do not bypass these controls through scripts, IDEs, hooks, APIs, or delegated agents. Do not disable repository checks.
- History rewrites, force pushes, branch deletion, discarding edits, releases, and publication require separate informed human permission.
- These are agent instructions. Do not claim technical enforcement unless it is independently installed and tested.
- Never run blanket staging or destructive cleanup. Never commit or push on the owner's behalf without the review gates above.

## 2. Implementation discipline

- Read current specs, decisions, task notes, and code before editing. Resolve consequential conflicts before making the disputed change.
- Work in small, verifiable steps. Keep unrelated cleanup separate.
- Make reversible engineering choices independently within the approved scope. Escalate changes to product intent, profile compatibility, or data access to the owner.
- Update the active change as understanding improves. Archive verified changes only. Do not mark a blocked check successful.
- Apply separation of responsibilities, dependency inversion, DRY, KISS, and YAGNI pragmatically. Every abstraction must solve an identifiable problem. Keep financial rules in one place. Avoid premature plugins, unused layers, and speculative infrastructure.
- Use clear domain vocabulary, cohesive functions, readable types, and consistent formatting.
- Comment reasons, tradeoffs, constraints, and surprising edge cases. Maintain comments when logic changes. Do not narrate obvious code.
- Evaluate dependencies and record significant choices. Prefer project-local tooling. Do not use elevated permissions or install system packages silently.
- Never store real financial data, secrets, access tokens, personal profiles, or private logs in Git, fixtures, memory, or prompts. Use synthetic examples only.
- Errors must state what failed, whether data was saved, and how to proceed.
- Verify normal, failure, and boundary paths. Add regression tests where feasible. State actual OS coverage, keyboard checks, and theme checks when relevant.
- Do not implement M1 product features during B0, and do not make live provider requests during bootstrap.

## 3. Boundary rules

- **B0 bootstrap**: implement the native blank shell, build tooling, checks, tests, agent workflow, and project documentation. Document exact versions, verification evidence, and limitations.
- **M1 product**: do not implement user-facing features. Specify all future MVP capabilities in sections 6–10 of the master specification, including edge cases, interfaces, acceptance examples, and dependencies.
- `openspec/specs/` holds verified baseline capabilities only. `openspec/changes/` holds the active B0 change and proposed M1 changes. Do not apply pending M1 changes or synchronize unverified behavior into `openspec/specs/`.
- English only for all authored repository instructions, specifications, requirement headings, scenarios, tasks, design notes, configuration prose, memory, comments, test names, README, and changelog. English documentation does not limit future UI locales or international input. Preserve standard identifiers, product names, and machine-generated formats.
- OpenSpec++ is CheapApp's local name for standard OpenSpec plus project documents, durable memory, and progress notes. No third-party fork is assumed. The application must never depend on OpenSpec at runtime.

## 4. Decision language

- **Owner decision**: binding product behavior unless the owner changes it. The final answers Q01–Q20 in the master specification override preliminary ideas.
- **Engineering default**: a concrete, reversible recommendation adopted for now and recorded as such. Never attribute an engineering default to the owner.
- **Open**: document the decision, its impact, and the recommended next step. Do not silently invent a final policy. An unresolved future feature must not block the blank B0 shell.

## 5. Persistent memory

Memory is evidence and context, never authorization to send data, commit, or push.

1. Start each session with `AGENTS.md`, `openspec/RULES.md`, and `openspec/memory/index.md`. Read only relevant project documents, specs, and decision entries. For an existing change, read `progress.md`, `tasks.md`, and its delta spec before editing. Compare them with files, Git, and test results. Reconcile stale statements explicitly.
2. After each meaningful step, update the relevant checkboxes and append a concise dated entry to the change's `progress.md`. Before pausing, replace the current handoff summary. Preserve evidence and reasons, not private reasoning or raw transcripts.
3. At completion, extract reusable decisions and lessons once and link them from the index. Keep task-specific details with the change through archival. Never duplicate the entire task history in global memory.
4. A resuming agent must be able to learn the last verified state, changed files, reasons for choices, actual checks, unresolved risks, Git state, and the next executable action without reading the previous conversation.

Minimum `progress.md` fields: change ID, phase, timestamp with zone, objective, last verified result, task IDs, what changed and how, brief rationale, files, exact commands and outcomes, skipped checks and reasons, open risks, next action, and Git/review state. Allowed phases are `proposed`, `in progress`, `blocked`, `ready for review`, and `archived`. Never fill a proposed change with fictional work.

## 6. Specification authoring

- Requirements use stable capability slugs, unique requirement titles, short normative SHALL statements, and testable scenarios.
- Each independent rule needs a requirement or explicit coverage in another requirement. Provide normal and boundary cases.
- Scenario headings use exactly four hashtags (`#### Scenario: ...`). Every scenario has a trigger (`GIVEN` or `WHEN`) and an outcome (`THEN`). Keep requirement descriptions under 500 characters.
- Keep calculations in their owning capability and link consumers instead of duplicating the calculation.
- Planned scenarios are not executed tests. Keep the distinction explicit in traceability and verification reports.
- Validate every change and spec with the installed OpenSpec CLI, including strict validation when supported. An empty successful run cannot prove coverage.

## 7. Verification and reporting integrity

- Never report an artifact as completed without verifying its existence and substantive content. Directory existence, metadata files, and placeholder README files do not prove a spec, design, task list, or progress log exists.
- Never treat placeholders, empty templates, skeleton files, or generic copy-paste text as completed work. Report them as pending or placeholder.
- Never record unverified completion in memory, progress logs, changelogs, or reports. If a check did not run or an artifact was not inspected, say so explicitly.
- Distinguish **planned**, **implemented**, **tested**, **blocked**, and **reviewed** states. Do not merge them: a planned scenario is not an executed test; an implemented feature is not a tested feature; a passing check is not human review.
- Validate actual artifact counts against expected counts before reporting completion. At minimum reconcile project documents, memory documents, root documents, change specifications, owner decisions Q01–Q20, acceptance examples A01–A22, and B0 scenarios B01–B05 against the master specification and this repository's current authorized phase.
- Reconcile memory and documentation with actual repository state after each meaningful step. Correct stale links, inaccurate completion claims, and attribution errors immediately, and record what actually exists and what remains pending.
- Report commands with their exact outcomes (pass, fail, exit code, test counts) and list checks not run with reasons. Never claim a blocked or pending host check passed based on a different host or a DOM-only test.

## 8. Repository security (permanent requirements for a public repository)

Treat this repository as publicly accessible at all times, including private-looking branches, local worktrees, test fixtures, generated reports, and Git history. Every coding agent MUST:

- Never commit or write secrets, credentials, API keys, access tokens, private keys, real financial data, real user profiles, or private logs into tracked files, fixtures, memory, commit messages, screenshots, generated reports, or agent prompts.
- Use synthetic data only for tests, examples, and documentation.
- Review every new or changed file for sensitive information before requesting commit approval, and inspect untracked and binary files as well as ordinary diffs.
- Review the complete outgoing change set, including previously created commits and untracked content, before requesting push approval.
- Keep secrets out of documentation, agent memory, screenshots, logs, and generated verification reports. Store private verification artifacts only in ignored local locations and never include unrelated user files or windows.
- Maintain `.gitignore` whenever introducing a new tool, dependency, local storage format, profile/backup format, or generated output. Do not rely on `.gitignore` to remove files already tracked or present in history.
- Never assume an ignored file is encrypted or otherwise protected. Ignore rules only prevent accidental tracking; they do not secure local data.
- Preserve intended public content: `AGENTS.md`, `openspec/RULES.md`, project specifications and memory, public security documentation and encryption design, source code and configuration templates, lockfiles, required application assets, and safe synthetic fixtures. Do not remove legitimate security documentation merely because it describes security mechanisms.
- Do not upload repository contents to external scanning or storage services without explicit human authorization. Prefer established local secret-scanning tools when available.
- Record reusable security findings and lessons in OpenSpec memory without reproducing secret values. Report affected paths and Git references, severity, and recommended remediation/rotation; never rewrite Git history automatically, and request explicit human approval before any destructive remediation.
- Never claim that the repository is completely secure based solely on automated scanning. State actual scan coverage, tools used, and limitations.
