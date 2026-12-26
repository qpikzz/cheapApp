# Spec Delta: backups

## Purpose

Define optional encrypted monthly profile backups for CheapApp, including calendar-month retention, verification before pruning, preservation of manual and unrelated files, explicit disabled or unavailable behavior, and verified restore.

## ADDED Requirements

### Requirement: Encrypted monthly automatic backups

When automatic backups are enabled, CheapApp SHALL create at most one encrypted backup per profile per calendar month in a user-selected directory. Each backup MUST be a complete encrypted profile container compatible with `profile-storage` and MUST NOT contain plaintext financial data, keys, passwords, display names, or balances in its file content or filename.

#### Scenario: First safe checkpoint of a month creates one backup

- **WHEN** backups are enabled for a profile and the profile reaches its first successful opening or verified safe checkpoint in a new calendar month
- **THEN** exactly one complete encrypted backup for that profile and month exists in the selected directory

#### Scenario: Repeated launches in one month do not duplicate backups

- **WHEN** the same profile is opened or saved several times within the same calendar month
- **THEN** no second automatic backup is created for that profile and month

#### Scenario: Session spanning month-end creates the new month backup

- **WHEN** an open profile session crosses into a new calendar month and reaches a verified safe checkpoint
- **THEN** one automatic backup for the new month is created while the earlier month's automatic copy remains subject to normal retention

### Requirement: Offline gaps create only the current snapshot

The automatic trigger SHALL NOT backfill calendar months when the app was not run or the profile was offline. When the profile next reaches a safe checkpoint, only the current month's snapshot may be created, and no synthetic copies for skipped months are generated.

#### Scenario: Months offline are not backfilled

- **WHEN** a profile is opened after several months without running and backups are enabled
- **THEN** only the current calendar month receives a new automatic backup and no copies are fabricated for the skipped months

### Requirement: Three calendar month retention

CheapApp SHALL retain at most the three most recent calendar-month automatic backups for each profile. Retention MUST use calendar month keys rather than a fixed day count, and months with no backup are not treated as copies to synthesize. Manual backup copies MUST NOT be counted as automatic copies or deleted.

#### Scenario: A16 four monthly saves keep the latest three automatic copies

- **WHEN** four consecutive monthly automatic backups are created for one profile alongside an unrelated manual backup
- **THEN** the latest three automatic monthly copies remain, the oldest automatic copy is pruned only after verification of the new copy, and the manual backup and unrelated files survive unchanged

#### Scenario: Retention is scoped to one profile

- **WHEN** automatic backups for two profiles share the same selected directory
- **THEN** pruning for one profile never deletes or modifies the other profile's automatic backups

### Requirement: Verify before pruning and preserve on failure

CheapApp SHALL verify that a new backup is complete, authenticates, and belongs to the expected profile before pruning any older automatic backup for that profile. If writing, verification, or storage fails, all older automatic copies MUST be preserved and the failure MUST be reported without claiming a successful backup.

#### Scenario: Failed new backup preserves older copies

- **WHEN** a new automatic backup cannot be written or fails verification
- **THEN** no older automatic copy is pruned, all previously valid copies remain, and the report states that the backup failed

#### Scenario: Unavailable or full storage preserves older copies

- **WHEN** the selected backup directory is unavailable, unwritable, or full
- **THEN** older automatic and manual copies remain untouched and CheapApp reports the storage failure with the next action

#### Scenario: Failed replacement never prunes the last good backup

- **WHEN** a backup replacement fails after a new temporary copy was attempted
- **THEN** the last good automatic copy and all other valid copies remain recoverable and nothing is pruned

### Requirement: Manual and unrelated file preservation

Backup pruning SHALL delete only app-created automatic backups proven to belong to the same profile. CheapApp MUST NEVER delete manual backup copies, other profiles' backups, or unrelated files, regardless of filename similarity.

#### Scenario: Manual copy is never deleted

- **WHEN** a manual backup or copied file exists in the selected directory during retention
- **THEN** that file is left byte-for-byte unchanged and is never counted toward automatic retention

#### Scenario: Unrelated file is never touched

- **WHEN** an unrelated file, including one resembling the automatic naming pattern, exists in the backup directory
- **THEN** ownership verification fails or excludes it and the file is left untouched

### Requirement: Disabled backup behavior

Backups SHALL be configurable off. When disabled, CheapApp MUST NOT create automatic backups or prune existing automatic or manual copies; existing copies remain untouched, and re-enabling resumes the monthly trigger without backfilling skipped months.

#### Scenario: Disabling backups stops creation and pruning

- **WHEN** the user disables backups
- **THEN** subsequent profile openings and saves create no automatic backups, no existing copies are pruned or modified, and a later re-enable creates only the current month's snapshot when triggered

### Requirement: Moved or missing backup directory

The backup directory preference SHALL be revalidated when it is missing, unavailable, or carried to another machine. CheapApp MUST report the condition, preserve existing copies, and MUST NOT silently create, search for, or switch to another directory without user selection.

#### Scenario: Missing directory is reported without fallback

- **WHEN** the configured backup directory is missing or inaccessible
- **THEN** CheapApp reports that backups are unavailable, creates no fallback directory, prunes nothing, and keeps existing copies untouched

#### Scenario: Profile moved to another machine revalidates the path

- **WHEN** a profile with a stored backup directory preference is opened on another machine
- **THEN** the inherited directory path is treated as unverified until the user reselects or validates it, and no machine secret is copied in the profile

### Requirement: Password-authenticated verified restore

Restore SHALL be initiated separately from normal opening, require the password used when the selected backup was made, and verify authenticated decryption, supported format, and expected profile identity before replacing a valid current profile. Wrong password, corrupt backup, unsupported version, or profile mismatch MUST leave the current profile unchanged.

#### Scenario: A15 earlier backup opens with its original password

- **WHEN** a current profile is opened with its new password after password rotation and an earlier backup is restored separately
- **THEN** the backup authenticates only with the password used when that backup was made, while the current file remains openable with the new password

#### Scenario: Failed restore leaves current profile intact

- **WHEN** restore is given a wrong password, damaged backup, unsupported backup version, or a backup for a different profile
- **THEN** restore is rejected with a clear message and the current profile file remains unchanged and valid

#### Scenario: Successful restore uses safe replacement

- **WHEN** a valid matching backup authenticates and is verified for restore
- **THEN** the current profile is replaced through the verified safe-replacement path, the backup remains in place unless separately managed, and the user is warned that later changes were rolled back

### Requirement: Local calendar boundaries and clock rollback protection

Backup scheduling SHALL use local calendar-month boundaries from the current OS timezone. If the system clock moves backward, CheapApp MUST NOT create a duplicate automatic copy for an already-covered month or prune valid copies based on the rolled-back clock; it SHALL surface the clock anomaly and preserve existing backups.

#### Scenario: Automatic backup month follows local system time

- **WHEN** the local OS timezone crosses the first day of a new calendar month at a safe checkpoint
- **THEN** CheapApp uses the local month key for the automatic backup without shifting stored calendar dates or duplicating the prior month's copy

#### Scenario: Clock rollback does not duplicate backups or prune

- **WHEN** the system clock moves backward into a previously covered backup month
- **THEN** CheapApp reports the anomaly, creates no duplicate automatic copy for that month, prunes nothing, and leaves existing automatic and manual backups untouched
