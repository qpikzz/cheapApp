# Tasks: add-profiles

All tasks are planned M1a work and remain unchecked. No profile code or M1 test exists during Phase 5 documentation reconciliation.

## 1. Profile model and identity

- [ ] 1.1 Define the profile record and encrypted-payload fields for stable UUID, display name, optional birth date, immutable base currency, timestamps, and profile-scoped preferences; add pure validation tests for required fields and stable identity. Verify with unit tests for rename retention and missing optional birth date.
- [ ] 1.2 Define profile list/selection state from user-selected file paths and implement a create-profile draft that delegates container encoding to `profile-storage`. Verify with tests for new files, existing files, unusual filenames, and unavailable paths.
- [ ] 1.3 Keep display name and optional filename login distinct from UUID and salt; add tests that rename and filename changes preserve identity and public metadata exposes no display name or balances.

## 2. Authentication and session lifecycle

- [ ] 2.1 Implement open, manual logout, app close, and reopen flows that require password entry through `profile-storage` every time the profile is opened. Verify with tests for manual logout, close, reopen, and failed authentication.
- [ ] 2.2 Implement the no-idle and no-OS-lock-logout policy for MVP and add a regression test confirming neither event closes the session. Verify with a deterministic clock/lock-event fixture.
- [ ] 2.3 Implement neutral unlock failure presentation and ensure failed opens reveal no profile content and do not overwrite files. Verify with wrong-password and damaged-file fixtures.
- [ ] 2.4 Add cancellation tests for profile selection so cancelling keeps the current profile and state unchanged.

## 3. Switch and profile isolation

- [ ] 3.1 Introduce profile ID plus session-generation tokens on asynchronous requests; cancel or invalidate previous-profile work on switch. Verify with delayed quote and AI request fixtures that late responses cannot write or render into the new profile.
- [ ] 3.2 Clear previous-profile UI state, conversations, temporary view data, open share previews, suggestion overlays, menus/dialogs, and decrypted material on switch, exit, and close. Verify with synthetic profile fixtures and UI state assertions.
- [ ] 3.3 Keep theme, locale, sidebar state, display currency, map visibility and weighting, support reminders, AI permissions and endpoint preferences, category configuration, planning settings, backup preferences, and support preferences profile-scoped; verify switching between profiles with different preferences shows no leakage.
- [ ] 3.4 Exercise A18 with in-flight proposal or quote requests during a profile switch and confirm no prior-profile mutation or private conversation appears in the destination profile.
- [ ] 3.5 Verify two profiles differing in locale, sidebar state, map visibility/weighting, support reminders, AI permissions, and open share preview/suggestion overlay show only the destination's preferences after switch and no carried transient surface or reminder state.

## 4. Portable profile workflow

- [ ] 4.1 Implement opening a copied profile by path and password on a second OS host; verify A15 workflow with `profile-storage` and `backups` fixtures for current file and earlier backup.
- [ ] 4.2 Show export/transfer guidance that a profile file name may reveal login metadata but never contains a public display name or balances; add documentation checks.
- [ ] 4.3 Document unlocked-session and rollback exposure limits alongside password rotation and backup password semantics. Verify documentation links and review checklist.

## 5. Checks, documentation, and review

- [ ] 5.1 Add integration tests combining profile switching with storage save, backup restore, AI conversation state, and quote cancellation using synthetic data only.
- [ ] 5.2 Update traceability, roadmap, memory, and project documentation with actual implementation and test evidence when work begins; do not mark planned scenarios as executed.
- [ ] 5.3 Run strict OpenSpec validation for this change and rerun the global command after edits.
- [ ] 5.4 Stop for human review before implementation, staging, committing, pushing, or archiving.
