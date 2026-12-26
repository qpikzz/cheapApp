# Spec Delta: profiles

## Purpose

Define independent portable profiles for CheapApp: creation, selection, opening, switching, manual exit, profile identity metadata, password reauthentication, profile-scoped preferences, and session isolation across profile changes.

## ADDED Requirements

### Requirement: Independent profile lifecycle

CheapApp SHALL let a user create, select, open, rename, switch, and manually exit independent profiles. Each profile MUST open from a user-selected file path with a password, retain its stable UUID across rename and file operations, and keep its financial data and settings separate from every other profile.

#### Scenario: User creates and opens an independent profile

- **WHEN** a user supplies a new profile file path, display name, password, and base currency
- **THEN** one encrypted profile is created and opened with its own stable UUID and no data from any other profile

#### Scenario: Renaming a profile preserves identity

- **WHEN** the user changes a profile's display name or renames its file
- **THEN** the internal UUID and all references to that profile remain unchanged

#### Scenario: Manual exit closes access

- **WHEN** the user performs manual logout
- **THEN** the profile session ends, decrypted data and UI state are cleared, and reopening that profile asks for the password again

### Requirement: Profile metadata and disclosure limits

A profile SHALL store a UUID independent of salt and filename, a display name distinct from public filename or login, optional birth date, immutable base currency, creation and update timestamps, and profile preferences. The app MUST NOT require birth-date disclosure without a confirmed need and MUST NOT expose display name or balances in public file metadata.

#### Scenario: Optional birth date is not required

- **WHEN** a user creates a profile without providing a birth date
- **THEN** creation succeeds without inventing a date and all required operations remain available

#### Scenario: Public filename reveals no private profile metadata

- **WHEN** a profile file is inspected outside the app
- **THEN** only filename, format version, and opaque container structure are visible and no display name, birth date, balance, or financial record is exposed

### Requirement: Portable profile inputs

A profile SHALL be usable on another trusted machine with a compatible CheapApp build, the profile file, and its password. A default filename MAY use the pattern `<login>.chp-profile`, where the login is optional identifying metadata and never key material. The base currency SHALL remain immutable after creation.

#### Scenario: A15 copied profile opens on another OS

- **WHEN** a closed profile file is copied to another supported OS and opened there by path with its password
- **THEN** the current profile opens, and any later password change or earlier backup restore follows the separate contracts of `profile-storage` and `backups`

#### Scenario: Base currency cannot be changed by display selection

- **WHEN** the user changes the display currency of an open profile
- **THEN** the profile's immutable base currency and stored historical facts remain unchanged

### Requirement: Reauthentication and session end

Manual logout and closing the application SHALL end profile access, and every reopen SHALL require the password. CheapApp MUST NOT automatically log out on idle time or OS session lock in the MVP. Product guidance MUST state the exposure risk of leaving a profile open in an unlocked or compromised OS session.

#### Scenario: Application close ends access

- **WHEN** the user closes the application while a profile is open
- **THEN** the session ends and the next launch requires the profile password before showing its contents

#### Scenario: Idle time and OS lock do not trigger logout

- **WHEN** the profile remains open while idle time passes or the OS session locks and later unlocks
- **THEN** CheapApp keeps the current profile open without an automatic logout dialog

### Requirement: Neutral unlock failure

A failed unlock due to a wrong password or damaged profile SHALL show a neutral wrong-password-or-damaged-file message, reveal no profile contents, and leave the profile file untouched. Cancelling a profile selection or candidate unlock MUST keep the current session state unchanged.

#### Scenario: Wrong password reveals nothing

- **WHEN** the user enters an incorrect password for a profile file
- **THEN** CheapApp shows a neutral failure message, displays no profile data, and does not overwrite or modify the file

#### Scenario: Cancelled switch keeps the current profile

- **WHEN** the user cancels profile selection or abandons an unlock attempt while another profile is open
- **THEN** the current profile remains active with its previous UI state and no partial switch is applied

### Requirement: Profile switch isolation

On a profile switch, CheapApp SHALL clear the previous profile's UI state, decrypted view data, open share previews, and transient overlays, cancel or isolate in-flight requests, and prevent late responses from mutating the destination or leaking private conversations. Theme, locale, sidebar, map visibility or weighting, support reminders, AI permissions, category configuration, planning settings, and other preferences MUST remain isolated per profile.

#### Scenario: A18 in-flight request cannot cross a profile switch

- **WHEN** a profile switch starts while an AI proposal or quote request from the previous profile is in flight
- **THEN** the in-flight work is cancelled or discarded, the new profile receives no previous-profile mutation, and no private conversation appears in the new profile

#### Scenario: Profile themes and settings stay isolated

- **WHEN** two profiles are configured with different themes, category configurations, or planning settings and the user switches between them
- **THEN** the destination profile displays only its own theme and settings with no leakage from the previous profile

#### Scenario: R5.1 preferences and transient surfaces stay profile scoped

- **WHEN** two profiles differ in locale, sidebar state, map visibility or weighting, support reminders, and AI permissions and one has an open share preview or suggestion overlay
- **THEN** the switch closes and clears transient surfaces, and the destination profile shows only its own preferences, reminders, and permissions

#### Scenario: Late responses are rejected after switch

- **WHEN** a delayed asynchronous response arrives after the session generation has changed
- **THEN** CheapApp rejects or discards it without changing data, notifications, or visible state for the active profile

### Requirement: External portable profile paths

Portable profile opening SHALL accept user-selected `.chp-profile` paths outside the default profile directory and outside the application user-data tree. Opening an external path MUST NOT copy, move, or silently rewrite the file; the profile's stable UUID and password rules apply unchanged.

#### Scenario: User opens a portable profile from another location

- **WHEN** the user selects a valid `.chp-profile` file on a removable drive or another folder outside the default profile directory and supplies its password
- **THEN** CheapApp opens that external profile without requiring it to be copied into the default profile directory or changing the file's location

#### Scenario: External profile identity remains independent of path

- **WHEN** an external profile is closed and reopened later from a different external path
- **THEN** its stable UUID, display name, and password rules remain unchanged and no silent write occurs during open
