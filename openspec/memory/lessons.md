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

### LES-011 — ZIP-snapshot review was overstated as commit-bound human approval

- **Symptom**: Progress and memory stated that Phase 2 documentation passed independent human review for committed snapshot `ce53043`, although the earlier review examined a Phase 2 ZIP snapshot and no human sign-off or commit approval is documented.
- **Cause**: Review scope was conflated with Git identity and human approval; the reviewed artifact was a ZIP snapshot, not a commit or a human sign-off record.
- **Fix**: Phase 4 corrected bootstrap, profiles, profile-storage, backup, roadmap, and memory wording to identify independent AI ZIP review, avoid commit-bound or human-signoff claims, and retain the owner's manual observation separately.
- **Prevention**: Record review type, reviewer, artifact snapshot, and scope precisely; never bind a review to a commit or describe it as human approval without explicit evidence.

### LES-012 — Windows ZIP separators break POSIX-compatible extraction

- **Symptom**: The Phase 3 review archive stored Windows backslashes in nested entry names, so a POSIX-compatible ZIP reader could treat paths as flat or fail to extract nested files.
- **Cause**: The packaging step used host-default separators instead of archive-standard forward slashes.
- **Fix**: Phase 4 packaging emits forward-slash repository-relative paths with exact case, keeps the ZIP outside the repository, and verifies entry names and extraction with Python's `zipfile` module.
- **Prevention**: Normalize every archive member name to a POSIX-style relative path, reject absolute/backslash names, and verify extraction using a POSIX-compatible reader before handoff.

### LES-013 — Automatic closure side effects were conflated with intentional corrections

- **Symptom**: Phase 4 review R2 found closed-month wording that could be read as requiring closure or recalculation itself to touch Statement rows, while intentional edits still needed audit and confirmation behavior.
- **Cause**: Automatic month-status transitions and deliberate user row actions shared one vague "closed-month correction" description.
- **Fix**: Requirements, design, tasks, and project/memory text now state that automatic closure and recalculation never mutate rows or observations; intentional add/edit/delete/duplicate/date-move/import/undo actions warn, check source and destination months, use one batch confirmation, and apply only requested changes on confirm.
- **Prevention**: Separate system-initiated invariant maintenance from user-initiated mutations in every workflow with derived status or caches.

### LES-014 — "Last three closed months" left the historical endpoint ambiguous

- **Symptom**: Phase 4 review R4 observed that Q03's three-closed-month average did not define whether the window ends at the selected month, the current month, or another anchor, and a later month could appear to change earlier coverage.
- **Cause**: An owner decision fixed window size, but an implementation endpoint was written as if it were fully specified.
- **Fix**: Adopt and clearly label a proposed selected-period default (selected month if closed, otherwise most recent closed month before it), preserve Q03/incomplete-history rules, and record it as DEC-014 pending human review.
- **Phase 5 outcome**: The owner accepted the selected-period anchor; DEC-014 and memory now treat it as accepted for M1 specification while implementation tests remain pending.
- **Prevention**: Distinguish owner-decided policy from implementation defaults explicitly; give period-based formulas a named, testable anchor.

### LES-015 — Prototype reference was not a license to import code, assets, or behavior outside scope

- **Symptom**: The R5.1 HTML/SVG reference described a rich browser prototype, including min-width, sample values, and SVG artwork, while B0 requires a blank window and the repository must avoid importing unreviewed prototype assets or code.
- **Cause**: Treating a visual/interaction reference as an implementation package would have expanded B0 scope and risked provenance or asset-license problems.
- **Fix**: Phase 5 used the reference only to author specifications, design-system documentation, and memory decisions; the Pocket SVG stayed external during Phase 5, the prototype zip is ignored and outside authored changes, and no prototype code or sample data entered the repository. Phase 7 later imported only the owner-approved SVG as the B0 favicon.
- **Prevention**: State the reference artifact's role explicitly and separate design intent from implementation authorization; import assets only after explicit owner direction and provenance review.

### LES-016 — Shared R5.1 behaviors can contradict across owning specs unless mapped together

- **Symptom**: Support/Share geometry, Planning support eligibility, equity classification/weighting, AI permissions, and theme/locale state span several capabilities; addressing one spec in isolation can leave stale rules in another owner.
- **Cause**: A visible surface consumes contracts owned by multiple domains (Dashboard/Support/Planning, Holdings/Market Data/Dashboard, Personalization/Settings/Profiles/AI).
- **Fix**: Phase 5 reconciled architecture, security, product, traceability, and the affected specs together; DEC-015–DEC-022 and the traceability table map each cross-capability rule to owning requirements and named scenarios.
- **Prevention**: For each shared surface, identify the data owner, layout/UI owner, preference owner, and failure boundary; update every consumer and trace the exact requirement/scenario names before claiming consistency.

### LES-017 — An unresolved external destination must not become a fabricated link

- **Symptom**: Support service visibility and reviewed destination URL are separate concerns; OQ-015 leaves the provider/destination choice open, which could tempt placeholder or invented payment links.
- **Cause**: Rendering the visible service actions requires a URL, but visibility does not prove that a reviewed destination exists.
- **Fix**: DEC-021 and the support scenarios keep each service selectable/hideable independently and show it unavailable or omitted without a reviewed URL; no guessed URL, payment processing, or callback is allowed.
- **Prevention**: Model external destinations as reviewed configuration with explicit unavailable states; never synthesize URLs from names or local financial state.

### LES-018 — Passing global spec validation did not refresh historical memory and entry documents

- **Symptom**: After all 17 changes passed strict validation, several memory/entry documents still reported 13 populated changes, 4 placeholders, and pending OQ-003/IR-002 decisions.
- **Cause**: Phase 4/partially updated Phase 5 edits concentrated on specs/project docs while secondary summaries retained pre-Phase 5 counts.
- **Fix**: Phase 5 reconciliation updates memory index, known issues, lessons, conventions, decisions, traceability, root entry docs, and progress logs against the current 85/182/433 totals, resolved questions, and final check outcomes.
- **Prevention**: Treat counts, statuses, and decision states as cross-file assertions; search for stale numbers and placeholder wording across every documentation layer after global validation, not only the files just edited.

### LES-019 — Accepted design decisions are still not implementation or execution evidence

- **Symptom**: Phase 5 resolved several policy/default questions and recorded detailed R5.1 specifications, which could be misreported as implemented M1 behavior or executed tests.
- **Cause**: Owner/reviewer acceptance of a direction is a specification status, not code, test, review, or release evidence.
- **Fix**: DEC-014–DEC-022 are marked accepted for M1 specification and planning only; all M1 tasks remain unchecked, actual planned tests are not created, and no application source or live provider request was added.
- **Prevention**: Keep accepted-decision, specified, implemented, tested, and reviewed states distinct in every report; planned verification remains a future obligation.

### LES-020 — Counting every visible window rejected a valid Tauri shell

- **Symptom**: On Windows 10.0.26300 x64, both built and dev native smoke runs failed with `Expected exactly one visible top-level window for process <pid>, found 2.` even though the Tauri app window was present and healthy.
- **Cause**: The window helper counted all visible top-level windows owned by the PID. WebView2/Tauri exposes an additional owned `Tao Thread Event Target` helper window (empty title, owner handle 0, 16×16, style `0x94000000`, extended style `0x080800A0`). The helper was a valid runtime artifact, while arbitrary untitled windows must still fail closed.
- **Fix**: Added pure owned-window selection in `tests/native-smoke-lib.mjs` with an exact runtime-helper signature, kept raw all-window diagnostics, rejected unknown/duplicate/ambiguous candidates, revalidated the selected app handle with `IsWindow` and `-ExpectedHandle` before every mutating window action, and added 8 fixture tests (30 native fixtures; 36 tests total). The Windows built-mode smoke passed with zero console errors; dev mode then exposed a separate `/favicon.ico` 404 blocker.
- **Prevention**: Never solve a spurious-window failure by choosing the first matching handle or dropping the single-window guard. Classify only a confirmed, narrow runtime signature, preserve the full window list for diagnosis, fail closed on anything unknown, and revalidate the handle immediately before each action. Treat a runtime signature as version-coupled and review it when Tauri/WebView2 changes.

### LES-021 — Default favicon probes and wrapper tool caches can mask the real dev result

- **Symptom**: Windows dev native smoke failed closed on two `/favicon.ico` 404 console errors after the window guard was fixed. After adding a local favicon link, the same run reached close/exit but failed the final isolated-state assertion with `localAppData changed`.
- **Cause**: WebView2 requests `/favicon.ico` when the document has no icon declaration, and `index.html` had none. Once the favicon was fixed, npm wrapper tooling wrote `npm-cache/_logs/*-debug-0.log` and `npm-cache/_update-notifier-last-checked` under the redirected isolated `LOCALAPPDATA`; these were wrapper tool writes, not CheapApp application data.
- **Fix**: Imported the owner-approved `CheapApp-Pocket.svg` byte-identically from the Phase 5 R5.1 reference into `public/CheapApp-Pocket.svg`, linked it from `index.html` as `<link rel="icon" type="image/svg+xml" href="/CheapApp-Pocket.svg" />`, and set `npm_config_cache` to a separate isolated `tooling/npm-cache` directory while keeping the application-state snapshots intact. Windows dev smoke then exited 0 with zero console errors, cleanup confirmed, and isolated state unchanged.
- **Prevention**: Declare a local favicon asset so the webview does not probe a missing default path. Isolate wrapper/tool caches in their own directory rather than excluding `LOCALAPPDATA` from app-state checks or filtering console errors. Verify imported approved assets byte-for-byte and record their provenance.

### LES-022 - Adding a change or policy requirements shifts every aggregate count and status summary

- **Symptom**: After adding `add-domain-foundation` (8 requirements/15 scenarios) and appending 6 policy requirements/12 scenarios to six consumers, historical 17/85/182/433 totals in current-status documents became stale even though strict validation passed.
- **Cause**: Aggregate counts and implementation claims are duplicated across entry docs, project docs, traceability, and change progress docs; adding a new change can also leave "all M1 code absent" claims stale when foundation code is added.
- **Fix**: Recomputed 18 populated changes, 90 required artifacts, 196 requirements, and 460 scenarios; updated current-state docs and memory while preserving dated historical progress entries as snapshots; recorded DEC-023/DEC-024 and 39 passing Rust tests, and left product features explicitly unimplemented.
- **Prevention**: Treat change/requirement/scenario totals, dependency lists, and implemented-versus-planned status as cross-file assertions; after adding a change or spec requirements, search current-status docs for old totals and rerun strict validation. Do not rewrite dated historical progress outcomes unless clearly labeling them as snapshots.
