# Proposal: add-profile-storage

## Why

Profiles must remain portable, confidential, and recoverable while stored as ordinary user files on Windows and Linux. CheapApp needs one versioned encrypted container and safe file operations that reject damaged or unsupported input without destroying the last valid profile, survive interrupted writes and password changes, and detect concurrent writers. The precise v1 cryptographic format requires specialist review before shipping.

## What Changes

- Define one portable UTF-8 JSON encrypted profile container with a versioned header and authenticated encrypted payload.
- Specify the v1 direction: Argon2id-derived key encryption key, independent random data encryption key, XChaCha20-Poly1305 authenticated encryption, fresh salts and nonces, domain-separated associated data, and pinned algorithm/parameter mapping.
- Define defensive reading, neutral authentication failures, safe same-filesystem temporary replacement, verification, flush, rollback, temporary-file cleanup, and single-writer conflict handling.
- Define password rotation that rewraps the data encryption key with fresh salt and wrapping nonce while preserving payload ciphertext unless the payload is re-encrypted, and document why older copies still accept earlier passwords.
- Define version migration with rollback and rejection of unsupported or malformed containers without overwrite.

## Capabilities

### New Capabilities

- `profile-storage`: Versioned encrypted profile container format, password-based key wrapping, defensive decode, safe save and replacement, password rotation, migration, and concurrent-writer protection.

## Non-Goals

- No profile UI lifecycle, switching, preferences, or conversations beyond storage contracts; `profiles` owns those.
- No automatic monthly backup scheduling, retention, or restore flow; `backups` owns those.
- No server-side key recovery, password reset, hardware binding, compulsory keyfile, secret backdoor, or homemade cryptography.
- No M1 implementation is authorized by this proposal.

## Dependencies

- Owner-adjacent acceptance example A15 and review gates in the master specification; no owner Q item overrides the crypto direction.
- `add-profiles` for profile identity fields and open/switch lifecycle.
- `add-backups` consumes container encode/decode and verification contracts for encrypted copies and restore.
- Open decisions OQ-005 (password policy and Argon2id calibration) and OQ-006 (precise encryption format review and interoperability fixtures).
- Maintained reviewed Rust cryptographic libraries and OS cryptographic randomness must be selected and reviewed before implementation.

## Impact

Future M1a implementation adds Rust profile-format and file-adapter modules, typed commands for open/save/password-change/migrate, and synthetic fixtures only. No B0 source code changes are authorized. Any real profile, password, key, or user financial data is prohibited from tracked files.
