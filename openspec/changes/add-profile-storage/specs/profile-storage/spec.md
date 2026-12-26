# Spec Delta: profile-storage

## Purpose

Define CheapApp's portable encrypted profile container, defensive decoding, safe save and replacement, password rotation, version migration, and concurrent-writer handling so profiles remain private, recoverable, and portable across supported desktop targets.

## ADDED Requirements

### Requirement: Portable versioned container

CheapApp SHALL store each profile in one UTF-8 JSON container with a versioned header containing `version`, `salt`, `key_nonce`, `data_nonce`, and `encrypted_key`, plus a Base64 authenticated-encrypted `payload`. Binary fields MUST use strict Base64. Public file metadata MUST NOT expose display name, birth date, balances, or financial records.

#### Scenario: Container has only public structure

- **WHEN** a profile is encoded to its primary file
- **THEN** the file is one UTF-8 JSON object with the versioned header and encrypted payload, and no public field contains display name, birth date, balances, or statement data

#### Scenario: Container version mapping is explicit

- **WHEN** the storage implementation reads or writes a container version
- **THEN** it uses that version's pinned algorithm identifiers, input encoding, field lengths, and KDF parameters rather than silently accepting library defaults

### Requirement: Password-based authenticated encryption

The v1 direction SHALL derive a 32-byte key encryption key with Argon2id from the password and a fresh 16-byte random salt, generate a random independent 32-byte data encryption key, and use XChaCha20-Poly1305 with separate fresh 24-byte nonces and 16-byte tags under maintained reviewed libraries and OS randomness. Plaintext keys, passwords, and standalone password verifiers MUST NOT be persisted.

#### Scenario: Correct password opens the container

- **WHEN** the user supplies the correct password for an intact container
- **THEN** the key wrap authenticates, the data key is recovered, and the payload decrypts and authenticates successfully

#### Scenario: Wrong password fails neutrally

- **WHEN** the user supplies an incorrect password or the container is damaged
- **THEN** authentication fails with a neutral wrong-password-or-damaged-file message, exposes no content, and leaves the file unchanged

#### Scenario: Key and nonce material remain fresh

- **WHEN** a new profile is created or a payload is encrypted
- **THEN** OS cryptographic randomness supplies fresh salt, data key, and nonces as required, and no plaintext key, password, or verifier is written to disk

### Requirement: Associated data and domain separation

Container authentication SHALL use deterministic associated-data encoding and MUST separate key-wrap and payload domains. Metadata required to verify a field MUST be authenticated, and mutable wrapping fields MUST NOT be required to authenticate unchanged payload ciphertext so password rotation can rewrap the data key without rewriting the payload.

#### Scenario: Tampered wrapping or metadata fails authentication

- **WHEN** header metadata or wrapped key bytes are modified
- **THEN** authentication fails and the profile does not open

#### Scenario: Key wrap and payload domains do not substitute

- **WHEN** ciphertext from one authenticated domain is presented as the other domain
- **THEN** authentication fails rather than accepting the substituted value

### Requirement: Defensive input validation

Storage SHALL validate container size, JSON nesting, field set, field lengths, Base64 encoding, supported version, and resource bounds defensively before expensive or allocating work. Damaged, malformed, or unsupported containers MUST be rejected without overwriting, truncating, or modifying the input file.

#### Scenario: Unsupported version is rejected without overwrite

- **WHEN** the app opens a container with a version it does not support
- **THEN** it reports the unsupported version and leaves the input file byte-for-byte unchanged

#### Scenario: Malformed or oversized input is rejected

- **WHEN** a container has invalid Base64, missing fields, excessive nesting, excessive size, or truncated data
- **THEN** the reader rejects it before decryption and does not allocate unbounded resources or modify the file

### Requirement: Safe save and replacement

Saving a profile SHALL write a temporary encrypted file on the same filesystem, verify that it authenticates as the intended profile, flush it durably, replace the target using platform-appropriate replacement, and retain a rollback path until verification succeeds. Failures MUST preserve the last valid file, clean temporary data safely, and report what failed, whether data was saved, and how to proceed.

#### Scenario: Interrupted save preserves the last valid profile

- **WHEN** a write, verification, flush, or replacement step fails during save
- **THEN** the previously valid target file remains readable and the failure report states that the save did not complete

#### Scenario: Successful save leaves no temporary profile

- **WHEN** a save completes and is verified
- **THEN** the target contains the new authenticated container and temporary encrypted files are cleaned up without touching unrelated files

### Requirement: Single-writer and concurrent writer protection

Storage SHALL enforce single-writer semantics for a profile path and detect a stale simultaneous writer before replacement. A stale writer MUST NOT silently overwrite a newer successful save; it MUST report a conflict and preserve the newer valid file.

#### Scenario: Stale writer is rejected

- **WHEN** two sessions open the same profile and the second session attempts to save after the first session has already saved successfully
- **THEN** the second save is rejected as a conflict, the first session's saved file remains intact, and the user is told to reload or choose a resolution path

#### Scenario: Concurrent access does not corrupt the file

- **WHEN** simultaneous writers contend for the same profile path
- **THEN** at most one writer replaces the target at a time and the last valid authenticated profile remains recoverable

### Requirement: Password rotation

Password change SHALL verify the current password, generate a fresh salt and key-wrapping nonce, rewrap the data encryption key, verify the new container, and replace the old file safely. Payload ciphertext and its data nonce MUST remain unchanged unless the payload is re-encrypted, in which case a fresh data nonce MUST be used. A failed rotation MUST preserve the old file, and guidance MUST state that older copies retain earlier passwords and a stolen data key is not revoked by rewrapping.

#### Scenario: Password rotation succeeds

- **WHEN** the user changes the password with the correct current password and replacement succeeds
- **THEN** the new password opens the current file, the old password no longer opens the new header, and payload ciphertext is unchanged when no payload rewrite was needed

#### Scenario: Failed password rotation preserves access

- **WHEN** encoding, verification, or replacement fails during password change
- **THEN** the last valid file still opens with the original password and the failure is reported without data loss

#### Scenario: Older backup keeps its password

- **WHEN** an earlier encrypted backup or copy created before rotation is opened separately
- **THEN** it remains openable with the password used when that copy was made, and the UI does not claim that rotation revoked the older data key

### Requirement: Version migration and rollback

Supported older container versions SHALL migrate by decoding under their pinned mapping, writing and verifying a new-version temporary container, and replacing only after verification. Migration failures MUST roll back to the last valid file, and unsupported versions MUST be rejected without overwrite.

#### Scenario: Successful migration preserves recoverability

- **WHEN** a supported older-version profile is migrated
- **THEN** a verified new-version container replaces the old target and the old valid state remains recoverable until replacement succeeds

#### Scenario: Failed migration leaves the old profile intact

- **WHEN** migration fails during writing, verification, or replacement
- **THEN** the original version remains intact and openable and the failure reports that migration did not complete

### Requirement: Portable paths and unusual filenames

Storage SHALL treat the profile path as an opaque user-selected location, support spaces, Unicode, renamed or copied files, and paths valid on the destination OS, and MUST NOT embed machine-specific secrets or local absolute paths in the encrypted payload.

#### Scenario: Copied profile opens under a different path

- **WHEN** a valid profile file is copied to a new path or another supported OS and opened with its password
- **THEN** it opens without depending on its original filename or original machine's local paths

### Requirement: Password policy and strength feedback

Passwords SHALL be 12–128 characters with no mandatory character-composition classes, and password entry SHALL show a strength indicator. Authentication MUST reject passwords on an offline common-password blocklist before key derivation; the interface MUST explain policy failures without exposing secrets. Argon2id calibration parameters remain an open security-review decision before v1 files exist.

#### Scenario: Accepted and rejected password policy input

- **WHEN** a user chooses a compliant 12–128 character passphrase without requiring symbol or case composition, or chooses a password on the offline common-password blocklist
- **THEN** the compliant passphrase is accepted with a visible strength indicator and the blocklisted password is rejected before key derivation with actionable policy guidance

#### Scenario: Policy failure does not reveal or weaken secrets

- **WHEN** a password fails length or blocklist validation during creation or change
- **THEN** the error explains the unmet policy without echoing the password, does not persist a verifier or plaintext key, and leaves any existing file unchanged
