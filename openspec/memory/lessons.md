# CheapApp lessons

Each entry records a symptom, cause, fix, and prevention. Legacy entries are explicitly attributed to legacy spreadsheet analysis, not to observed CheapApp defects.

## Legacy spreadsheet pitfalls (legacy analysis)

### LES-001 — Month names without years collide

- **Symptom**: Reports combine or overwrite rows from different years when months are stored as names such as "January".
- **Cause**: Month labels lacked a year component, so distinct calendar periods shared a key.
- **Fix**: Use unambiguous calendar dates for transactions and year-month keys for plans.
- **Prevention**: Specs and storage contracts represent dates as full dates and planning periods as `YYYY-MM`. Tests cover identical month names in different years.

### LES-002 — Matching by subcategory text mixes unrelated groups

- **Symptom**: Renaming or duplicating a subcategory label causes formulas to combine unrelated categories.
- **Cause**: Calculations matched on display text rather than stable identity.
- **Fix**: Give every category and subcategory a stable ID; edits and renames retain the ID.
- **Prevention**: Requirements and scenarios use IDs for relationships and allow identical labels under different parents. See `add-categories` and A14.

### LES-003 — Copied cell references drift

- **Symptom**: Copying a worksheet month silently shifts formula ranges and changes totals.
- **Cause**: Spreadsheet formulas depend on relative cell positions.
- **Fix**: Query-based projections and explicitly referenced stable IDs replace cell-range formulas.
- **Prevention**: Copy operations in planning and statement duplicate records with new IDs and explicit source metadata; tests verify independent snapshots.

### LES-004 — Division by zero produces errors

- **Symptom**: Coverage or average formulas display spreadsheet errors when expenses are zero or history is missing.
- **Cause**: Formulas divide by sums without defined empty-denominator behavior.
- **Fix**: Define explicit zero-denominator results such as "No expenses" and show incomplete results when required values are absent.
- **Prevention**: Boundary scenarios in `add-budget-summary` cover zero expenses and missing history. Untracked months are never counted as observed zero-spend months.

### LES-005 — Transfers were conflated with income or expense

- **Symptom**: Moving money between the user's own accounts inflates income or expenses; a parent's transfer is sometimes missed as income.
- **Cause**: One worksheet type was used for both external flows and internal movements.
- **Fix**: Statement rows are only income or expense. Internal transfers are not statement rows; a transfer from a parent can be income.
- **Prevention**: `add-statement` explicitly excludes a transfer type and requires separate rows for refunds and mixed purchases.

## Bootstrap observations

### LES-006 — OpenSpec CLI may not be installed globally

- **Symptom**: `openspec --version` is not recognized on the bootstrap Windows host.
- **Cause**: OpenSpec is not installed on the machine PATH; npm network access is available.
- **Fix**: Probe with `npx -y @fission-ai/openspec@2.4.2` and pin the CLI locally in project devDependencies so the documented project commands are reproducible.
- **Prevention**: Record exact CLI version and commands in `tech-stack.md`; keep OpenSpec out of application runtime dependencies.

### LES-007 — Placeholder change directories were recorded as complete specifications

- **Symptom**: Documentation claimed the complete proposed English specification set and "specified only" M1 changes existed, while all 17 change directories contained only `.openspec.yaml` and a 1-line placeholder `README.md`; project documents and root README/CHANGELOG were missing.
- **Cause**: Directory existence and placeholder metadata were treated as evidence of substantive artifacts; completion was recorded without inspecting file contents or comparing artifact counts against expected counts.
- **Fix**: Phase 1 created the missing project documents and root files, reconciled memory to actual state, and marked every change/spec mapping in traceability as pending. The change specifications themselves remain pending later phases.
- **Prevention**: Apply the verification and reporting integrity rules in `openspec/RULES.md` section 7: verify existence and substantive content, never treat placeholders as completed work, validate artifact counts before claiming completion, and distinguish planned, implemented, tested, blocked, and reviewed states.

### LES-008 — ESLint missed Node globals for the native smoke script

- **Symptom**: `npm run lint` failed with 15 `no-undef` errors for `process`, `fetch`, `WebSocket`, `Buffer`, and `setTimeout` in `tests/native-smoke.mjs`.
- **Cause**: The ESLint config applied browser/Node globals only to `**/*.{ts,tsx}` and left `.mjs` scripts without Node globals.
- **Fix**: Added an ESLint config block for `**/*.mjs` with `globals.node` plus explicit `fetch` and `WebSocket` readonly globals; lint rerun passed.
- **Prevention**: Run `npm run lint` after adding scripts and include script file types in lint configuration reviews.

### LES-009 — Native automation fell back to an unrelated debugging target and ignored exits

- **Symptom**: Review probe showed a wait loop selecting any debugging page, including `https://other.invalid/`, and treating nonzero or signalled process exits as success. Shared report paths also overwrote dev/built evidence.
- **Cause**: Target selection matched by name or first page rather than exact parsed origin and proven process ownership; exit handling observed completion without asserting status; output paths were not mode-specific.
- **Fix**: Added `tests/native-smoke-lib.mjs` and 22 synthetic fixture tests for isolated per-run loopback ports, exact mode origins, ambiguous-target rejection, identity rechecks, owned process/window guards, normal exit/timeout/signal/spawn assertions, mode-separated private temp output, repository-output refusal, and isolated application state. Native scripts now refuse unproven conditions.
- **Prevention**: Never treat a running process or accessible page as owned evidence; fail closed on ambiguity and verify identity before interaction, assert successful exits, and distinguish wrapper status from app status. Fixture passes are still not native launch verification.

### LES-010 — Owner-reported manual observation is not automated native evidence

- **Symptom**: A human reports seeing the expected blank window after manually launching the app, while no native harness run, built-binary check, offline observation, resize/close test, or Linux evidence exists.
- **Cause**: Manual observation can easily be folded into a generic "native verified" claim even though it covers a different method and narrower scope.
- **Fix**: Record the owner-reported manual Windows blank-window observation in the B0 progress and memory, explicitly labeling it as manual and preserving automated/built/offline/resize/close/Linux gaps.
- **Prevention**: Name the observer, method, host, and scope for every native claim; never let manual observation satisfy automated harness scenarios or per-target verification requirements.
