# Design: add-profiles

## Context

Profiles are the top-level local boundary between people and preferences. The B0 shell intentionally has no profile picker, storage, or feature screens. This design specifies the profile domain and session lifecycle while delegating cryptographic container details and backup lifecycle to their owning changes. Several people can share one OS user account, so switching and closing must prevent one session from leaving state in another profile.

## Goals / Non-Goals

**Goals:**

- Create, select, open, switch, rename, and manually exit independent profiles identified by a path and password.
- Keep profile identity stable inside encrypted data and separate from mutable display text or public filenames.
- Enforce reauthentication after manual logout or app close and expose clear neutral unlock failures.
- Make profile switching and session end cancel, isolate, or reject in-flight work before it can mutate or leak into another profile.
- Keep profile-scoped preferences and theme state isolated.

**Non-Goals:**

- No idle timer or OS-lock-triggered logout in MVP (Q12).
- No server account, hosted sync, password reset, hardware binding, or secret recovery path.
- No duplicate implementation of container encryption, KDF, migration, or safe replacement; those remain in `profile-storage`.
- No AI or quote provider behavior beyond the profile-isolation contract those capabilities must call.

## Decisions

- **Profile identity (owner direction)**: A profile is a single encrypted payload identified internally by a stable UUID independent of salt and filename. `name` is editable display text and is not required to match the filename. `birth_date` is recorded when supplied and is not required for creation without a confirmed need. `currency` is the immutable base currency; display currency is a separate reversible view preference. `created_at` and `updated_at` use timestamps with offsets.
- **Portable file inputs**: The only inputs required on another trusted machine are a compatible app, the profile file path, and the password. A default filename may be `<login>.chp-profile`; a login in the filename is identifying metadata, never key material. Public filename, version, and container structural fields must not reveal display name or balances.
- **Session lifecycle (engineering default)**: Model states as closed, selecting/open-required, authenticating, open(profileId), switching, and closing. Opening always derives credentials and decrypts through `profile-storage`. Manual logout and app close transition to closed and clear decrypted material; any later open or switch requires the password again.
- **No idle automatic logout (Q12)**: Elapsed idle time and OS session lock do not end access in MVP. Product documentation must state that an unlocked session or compromised OS exposes open profile data.
- **Switch isolation (engineering default, R5.1)**: Every asynchronous quote, AI, save, import/export, or proposal request carries the originating profile ID and a session generation token. A switch increments the generation, cancels or isolates subscriptions, closes and clears previous-profile UI state including open share previews, category/comment suggestion overlays, menus, dialogs, and other transient surfaces, and resets temporary view data. It ignores or rejects late results. No command accepted for the previous profile may mutate the new profile. AI conversation lists and private conversation content remain profile-bound. The destination renders only its own preferences and active overlays.
- **Cancelled switch**: Cancelling profile selection or a failed unlock of the candidate profile keeps the current profile session unchanged; no partial switch state is rendered.
- **Failure handling**: Wrong password, damaged container, or unavailable profile is reported without revealing contents. Container-specific unsupported-version and authentication messages come from `profile-storage`; UI uses the neutral wrong-password-or-damaged-file message where appropriate. A failed unlock never overwrites the file.
- **Preferences (R5.1)**: Theme, locale, sidebar state, display currency, Accounts holdings color/map visibility, equity/crypto map visibility and weighting selection, support reminders, AI permissions and endpoint preferences, category configuration, planning settings, backup preferences, and other personalization choices are stored per profile. The application scopes styles, translated labels, and settings to the active profile and relists them after switching. UI-only transient state such as an open share preview, suggestion dropdown, menu, dialog, or recovered draft is never carried across a switch.

## Ownership Boundaries

- `profiles` owns profile lifecycle, identity metadata, profile-scoped settings association, reauthentication policy, and switch/cancel isolation.
- `profile-storage` owns container encoding/decoding, password verification, KDF/encryption, safe replacement, migration, and concurrent-writer detection.
- `backups` owns automatic monthly backup copies, retention, and restore; profiles only invoke restore through those contracts.
- `personalization` consumes profile preference storage for theme, locale, sidebar, and related R5.1 presentation; `dashboard` consumes profile-scoped map visibility/weighting and clears share previews on switch; `support` consumes profile-scoped reminders; `ai-assistant`, `market-data`, and `data-exchange` must use the session-generation contract for cancellation and late-response rejection.

## Error Paths and Requirements

- Wrong password or damaged file: neutral message, no content display, no overwrite, password field remains the next action.
- Unsupported file/version: `profile-storage` rejects without overwrite; profile UI reports that the file cannot be opened by this version.
- Switch with in-flight request or transient surface: previous request is cancelled or its late result is discarded; previous-profile share previews, suggestion overlays, dialogs, and other transient surfaces close and clear; no previous-profile mutation or conversation content appears in the new profile.
- Profiles with differing R5.1 preferences: the destination shows only its own locale, sidebar state, map visibility/weighting, support reminders, AI permissions, theme, and other settings, with no cross-profile leakage.
- Cancel switch: current profile remains active with unchanged state.
- Missing profile path: clear unavailable-file message; no empty profile is silently created.
- Unavailable birth date: creation and opening proceed without it unless a later confirmed requirement makes it mandatory; no invented value.

## Open Decisions

- **OQ-004 Profile calendar and time-zone policy**: affects close-boundary and timestamp display behavior; choose before implementing calendar-close logic. Next step: define storage of calendar dates separately from instants and profile time-zone behavior.
- **OQ-005 Password policy and KDF calibration**: affects accepted password rules and Argon2id costs; do not enshrine early 8–64 plus digit/symbol or longer-password guidance until reconciled and measured.
- **OQ-006 Precise encryption format review**: required before any real v1 profile file is shipped; profiles depend on the reviewed `profile-storage` contract and interoperability fixtures.

## Risks / Trade-offs

- Clearing UI state on switch reduces cross-profile visibility but adds deliberate cancellation complexity for AI and quote requests.
- Allowing profiles without birth date avoids unnecessary disclosure but requires nullable metadata handling.
- Shared OS accounts cannot be isolated by CheapApp once the OS session is compromised; documentation must not overstate protection.
- Without server recovery, forgotten passwords mean files remain unreadable; this is intentional and must be communicated honestly.
