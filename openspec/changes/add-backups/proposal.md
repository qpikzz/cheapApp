# Proposal: add-backups

## Why

Encrypted profiles limit damage from copied files but do not protect against accidental loss, failed saves, or corruption from another cause. CheapApp should optionally keep recent encrypted monthly copies so a user can recover an earlier state without a server. Owner decision Q11 requires monthly encrypted backups with three-month retention and a configurable off switch.

## What Changes

- Add optional automatic monthly encrypted backups for each profile in a user-selected directory.
- Support the engineering-default trigger: at most one automatic backup per profile per calendar month at first successful opening or safe checkpoint, including a session spanning month-end; offline months create only the current snapshot and repeated launches do not duplicate a monthly copy.
- Retain at most the three most recent calendar-month automatic copies per profile after verifying the new copy.
- Preserve manual backup copies and all unrelated files; prune only app-created automatic backups owned by the same profile.
- Add explicit behavior for disabled backups, unavailable or missing backup directories, failed writes, and moved profiles.
- Add restore with password authentication and verification before replacing a valid current profile.

## Capabilities

### New Capabilities

- `backups`: Optional monthly encrypted automatic backup scheduling, per-profile retention with verification, manual/unrelated file preservation, explicit disabled/unavailable behavior, and verified restore.

## Non-Goals

- No cloud sync, remote backup service, server recovery, or automatic upload.
- No deletion of manual copies, unrelated files, or the current primary profile during backup pruning.
- No unencrypted backup format or plaintext financial metadata in backup files.
- No backup UI implementation is authorized by this proposal; `add-personalization` owns future Settings placement.

## Dependencies

- Owner decision Q11 and acceptance examples A15 and A16.
- `add-profile-storage` owns the encrypted container format, authentication, safe replacement, and verification primitives used by backups and restore.
- `add-profiles` owns profile identity and session lifecycle needed to associate backups with a profile and require restore passwords.
- Open decision OQ-008 (backup location portability) affects how a stored directory preference is revalidated after a profile moves to another machine.

## Impact

Future M1a implementation adds a backup scheduler/adapter, per-profile backup preferences, backup directory handling, restore verification, and Settings controls when personalization work begins. No B0 source code changes are authorized. Backups are treated as sensitive encrypted files kept outside Git; only synthetic fixtures may be committed.
