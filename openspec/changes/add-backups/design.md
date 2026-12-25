# Design: add-backups

## Context

CheapApp profiles are single portable encrypted files. A user may lose a profile through disk failure, accidental deletion, or a later bad state. Q11 requires automatic monthly encrypted backups, a three-month retention limit, and an off switch. The backup adapter must never become a destructive cleanup tool for user files or manual copies, and restore must not replace a valid current profile until the backup is verified.

## Goals / Non-Goals

**Goals:**

- Create at most one automatic encrypted copy per profile per calendar month when backups are enabled.
- Keep the three most recent calendar-month automatic copies for that profile only after the new copy is verified.
- Preserve manual backup copies and unrelated files unconditionally.
- Handle disabled backups, missing/unavailable directories, full storage, failed writes, moved profiles, and restore failures explicitly.
- Require password authentication and verification of restored content before safe replacement.

**Non-Goals:**

- No server-side recovery, cloud backup, automatic upload, or password escrow.
- No plaintext backup, public balance metadata, or backup encryption algorithm separate from `profile-storage`.
- No retention policy based on a rolling 90-day age alone; retention uses calendar months (Q11).

## Decisions

- **Backup content (engineering default)**: each automatic backup is a complete independent encrypted profile container compatible with `profile-storage`, created only after a verified profile state and verified again by decoding/authenticating it before retention pruning. It is not a pointer, archive of plaintext, or partial patch. A backup created under a password continues to require that password when restored later, even after password rotation.
- **Trigger (engineering default from the master brief)**: when enabled, attempt one automatic backup per profile per calendar month at the first successful profile opening or safe checkpoint of that month, including when an open session crosses a month boundary. "Safe checkpoint" means a successfully verified open state or save; failed or partial saves do not trigger a backup. If the app was offline or not run for months, create only the current month's snapshot rather than backfilling missing months. Repeated launches in the same month must not create duplicate automatic copies.
- **Naming and identity (engineering default to review)**: use a private, non-financial naming convention in the user-selected directory, such as `<profile-uuid>.auto.<YYYY-MM>.chp-backup`; manual or copied backups use different names. No display name, balance, or account data appears in a filename. Do not infer ownership solely from filename text: maintain and verify a minimal app-managed backup index of automatic filenames, profile UUID, and month key, or an equivalent authenticated marker, before pruning. If ownership cannot be proven, skip pruning and report the condition. The exact marker/index design is an engineering detail to finalize during implementation review and must be tested against manual copies and unrelated files.
- **Retention (Q11)**: evaluate automatic backups for the active profile by calendar-month key and retain at most the three most recent months. Months with no copy are not synthesized. Verify the new backup successfully before pruning any older automatic copy. Manual copies are excluded from automatic retention and never deleted.
- **Disabled toggle**: disabling backups stops new automatic backups and stops automatic pruning. Existing automatic and manual copies remain untouched. Re-enabling resumes the monthly trigger without backfilling skipped months.
- **Missing/unavailable/full directory**: report the failure, preserve all prior copies, and do not claim a backup succeeded or prune anything. Do not silently create, search for, or switch to a different directory without user selection. If the selected directory is reachable but full or unwritable, keep older backups and report the storage failure. A user-selected directory may be created only through an explicit user action in Settings, not as silent fallback.
- **Moved profile / OQ-008**: a backup directory preference is device-specific. After copying a profile to another machine, mark an inherited directory path unverified until the user reselects/validates it. Never store machine credentials in the profile payload. Missing paths remain unavailable until corrected.
- **Restore**: restore is initiated separately from normal opening and never overwrites a valid current profile until the selected backup decrypts/authenticates, validates against the supported format, and matches the expected profile identity/context. Require the password used when that backup was made. On success, use the verified safe-replacement path and leave the backup file in place unless the user separately manages copies. On wrong password, corruption, unsupported version, or identity mismatch, leave the current profile unchanged.
- **Failure reporting**: errors state that the backup or restore failed, whether a new backup exists, whether older copies were preserved, and the next action. No passwords, keys, plaintext financial data, or unrelated filenames appear in errors or logs.

## Ownership Boundaries

- `backups` owns schedule trigger, per-profile month tracking, backup directory preference, automatic/manual classification, verified pruning, disabled/unavailable behavior, and restore orchestration.
- `profile-storage` owns encrypted container encode/decode, authentication, verification, safe replacement, and temporary-file cleanup.
- `profiles` owns active profile identity, open/switch/close lifecycle, and password entry; backup operations must be scoped to the active profile session.
- `personalization` will own Settings UI for location, toggle, manual copies, and restore confirmation.

## Error Paths

- New backup fails to write or verify: preserve previous automatic copies, do not prune, report failure.
- Two profiles share a backup directory: retention and pruning are filtered by verified profile identity so one profile never prunes another profile's automatic copies.
- Disabled backups: no scheduling, no pruning, existing copies untouched.
- Missing/relocated directory or moved profile: explicit unavailable state; no destructive fallback.
- Restore wrong password/damaged/unsupported/wrong profile: reject without changing current file.
- Restore mid-replacement failure: preserve last valid current profile through `profile-storage` rollback.
- Manual backup or unrelated file in the directory: never counted as automatic, never pruned, never modified.

## Verification Strategy

- Monthly trigger tests with deterministic clock: first open in month, repeated launches same month, session crossing month-end, offline multi-month gap, failed save not triggering, disabled toggle.
- Retention tests: four consecutive months leave latest three automatic copies (A16), manual copy survives (A16), unrelated files and another profile's backups survive, failed verification/write preserves older copies.
- Restore tests: A15 flow with earlier backup password and password change, wrong password/corrupt backup/wrong profile leaves current profile unchanged, successful restore uses verified replacement and keeps backup.
- Directory tests: unavailable/full/missing directory, disabled behavior, moved profile path revalidation, unusual paths and Unicode.
- Inspect backup content for absence of plaintext keys/passwords/financial data and absence of display names or balances in filenames.

## Risks / Trade-offs

- Backup directory can reveal profile count or filenames; use opaque naming and document metadata exposure.
- Automatic pruning is destructive if ownership is misidentified; fail closed, verify new copies, and require proof before deleting any automatic copy.
- Copying an encrypted file snapshots its old password semantics; users must understand that password rotation does not re-encrypt old backups.
- Restoring an older backup can roll back later changes by design; require explicit user choice and clear warning before replacement.
