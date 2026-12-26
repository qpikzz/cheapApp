# Proposal: add-profiles

## Why

Several people may share one computer, and a person may move a profile to another machine. CheapApp needs independent profiles that open from a user-selected file with a password, keep preferences isolated, and end access on manual logout or application close. Owner decision Q12 requires manual logout and logout on close, with no idle or OS-lock automatic logout in the MVP.

## What Changes

- Add independent profile creation, selection, opening, switching, renaming, and manual exit.
- Store a stable profile UUID independent of filename and encryption salt, a display name distinct from any public filename or login, recorded birth date when provided, immutable base currency, creation/update timestamps, and profile-owned preferences.
- Require a password whenever a profile is opened or reopened after manual logout or closing the app; failed unlock reveals no profile contents.
- On switch, clear previous-profile UI state, decrypted view data, open share previews, suggestion overlays, and transient surfaces, cancel or isolate in-flight requests, reject late cross-profile responses, and prevent previous-profile mutation or private conversation leakage.
- Keep theme, locale, sidebar state, equity/crypto map visibility and weighting, support reminders, AI permissions, category configuration, planning settings, and other preferences isolated per profile across switches. No idle or OS-lock automatic logout is added.
- Reconcile R5.1 preference and transient-surface isolation with Personalization, Dashboard, Support, AI, and Data Exchange while preserving authentication and portability rules.
- No M1 screen implementation is authorized by this Phase 5 documentation update.

## Capabilities

### New Capabilities

- `profiles`: Independent portable profile lifecycle, identity metadata, authentication entry, profile-scoped preferences, and session isolation on switch and exit.

## Non-Goals

- No profile encryption format, password hashing implementation, safe file replacement, migration, or concurrent-writer mechanism is owned here; `profile-storage` owns those.
- No automatic backup retention or restore is owned here; `backups` owns those.
- No idle timeout, OS-lock automatic logout, server account, password recovery service, or machine-bound profile is added.

## Dependencies

- Owner decision Q12 and acceptance examples A15 and A18; R5.1 profile-scoped preference and transient-surface rules.
- `add-profile-storage` for encrypted container read/write, password verification, and safe replacement.
- `add-backups` for backup restore behavior referenced by A15.
- `add-personalization` for profile-scoped theme, locale, sidebar, and settings presentation; `add-dashboard` for map visibility/weighting state and share preview; `add-support` for reminder preference and transient banner state; `add-ai-assistant` for permissions and conversation privacy; `add-market-data` and `add-data-exchange` must honor profile-switch cancellation and isolation.
- Open decisions OQ-004 (calendar and time-zone policy), OQ-005 (password policy and KDF calibration), and OQ-006 (precise encryption format review).

## Impact

Future M1a implementation adds profile commands, profile-session state, profile selection and creation UI, and profile-scoped settings storage for R5.1 preferences. The change updates no B0 source code by itself. Repository artifacts are specified in English and synthetic fixtures must be used; no real profile, password, or personal data may enter Git.
