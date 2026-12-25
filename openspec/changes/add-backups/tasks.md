# Tasks: add-backups

All tasks are planned M1a work and remain unchecked. No backup code exists at B0.

## 1. Backup preferences and storage directory

- [ ] 1.1 Add per-profile backup preferences for enabled state, selected directory, and last automatic backup month; define safe defaults and explicit user action to choose or create a directory. Verify with preference round-trip and profile-isolation tests.
- [ ] 1.2 Implement device-specific backup path validation and revalidation after a profile moves to another machine (OQ-008); never store machine secrets in the profile. Verify with moved-profile and missing-directory fixtures.
- [ ] 1.3 Define and implement opaque automatic backup naming plus an ownership record or equivalent marker that distinguishes app-created automatic copies from manual copies and unrelated files. Verify with unusual filenames, Unicode paths, manual copies, and unrelated files.

## 2. Monthly scheduling and retention

- [ ] 2.1 Implement the monthly trigger using a deterministic clock: at most one automatic backup per profile per calendar month at first verified open or safe checkpoint, including sessions crossing month-end. Verify with tests for first open, repeated launches, month rollover, and failed save.
- [ ] 2.2 Ensure months skipped while offline or closed are not backfilled; only the current snapshot is created when the profile next runs. Verify with a multi-month gap test.
- [ ] 2.3 Implement automatic retention of at most the three most recent calendar-month copies per profile using verified ownership. Verify with four consecutive monthly saves and confirm only the latest three automatic copies remain.
- [ ] 2.4 Ensure A16 manual backup survives retention and that another profile's automatic copies and all unrelated files remain untouched. Verify with mixed-directory fixtures and before/after file lists.

## 3. Backup creation and failure handling

- [ ] 3.1 Create each automatic backup as a complete encrypted container through `profile-storage`, verify it authenticates and matches the expected profile, and only then allow pruning. Verify with round-trip and corruption fixtures.
- [ ] 3.2 On write, verification, directory, or storage-full failure, preserve older automatic copies, prune nothing, and report that the new backup failed. Verify with injected failures and read-only/full-directory fixtures where feasible.
- [ ] 3.3 Implement the off switch so disabling creates no backups and prunes nothing while preserving existing automatic and manual copies. Verify with toggle and repeated-launch tests.
- [ ] 3.4 Handle a missing, unavailable, or unselected directory by reporting the condition and never falling back to another directory or deleting old copies. Verify with moved/missing folder fixtures.

## 4. Restore

- [ ] 4.1 Implement separate restore flow requiring the backup password, decrypting/authenticating through `profile-storage`, validating container/profile identity, and clearing the current profile only after verification. Verify with A15-style old/new password fixtures.
- [ ] 4.2 Reject wrong password, damaged or unsupported backup, and mismatched profile without overwriting the current file. Verify with synthetic failing fixtures and filesystem assertions.
- [ ] 4.3 Replace the current profile through verified safe replacement and rollback; on success keep the backup file and warn that later changes are rolled back. Verify with successful restore, injected replacement failure, and backup-retention assertions.
- [ ] 4.4 Ensure backup/restore errors and logs contain no passwords, keys, plaintext financial data, or unrelated filenames. Verify with captured error/log output tests.

## 5. Checks, documentation, and review

- [ ] 5.1 Add integration tests combining profiles, profile-storage, and backups for A15 and A16 with synthetic data only across simulated Windows/Linux paths.
- [ ] 5.2 Update traceability, memory, roadmap, and project documentation with actual evidence when implementation begins.
- [ ] 5.3 Run strict OpenSpec validation for this change and the global command after edits; stop for human review without committing, pushing, or archiving.
