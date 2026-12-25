# Design: add-profile-storage

## Context

CheapApp stores one portable primary file per profile so a user can move a closed profile between Windows and Linux without a server or account. The master specification gives an agreed v1 cryptographic direction but explicitly does not finalize a standard. This design separates the storage contract from `profiles` lifecycle and `backups` scheduling, and keeps KDF calibration and specialist format review open.

## Goals / Non-Goals

**Goals:**

- One UTF-8 JSON container with a versioned header and authenticated encrypted payload.
- Strong password-based key wrapping with a random data key, reviewed libraries, OS randomness, and pinned version mapping.
- Defensive reads that reject malformed, damaged, oversized, deeply nested, or unsupported input without overwriting it.
- Safe replacement that keeps the last valid file recoverable through interruption, failed save, failed password change, or failed migration.
- Single-writer semantics with stale/concurrent writer detection and explicit conflicts.
- Password rotation by rewrapping the data key and migration with rollback.

**Non-Goals:**

- No original or definitive cryptographic standard claim; v1 is a direction pending specialist review and interoperability fixtures.
- No server recovery, hardware binding, compulsory external keyfile, or guaranteed recovery.
- No backup retention or restore UX, profile selection UX, or feature data calculations.
- No custom cryptography, plaintext cache, or secret logging.

## Container Direction (Engineering Default, Pending OQ-006 Review)

The schematic below is the agreed direction, not a valid fixture:

```json
{
  "header": {
    "version": 1,
    "salt": "<base64>",
    "key_nonce": "<base64>",
    "data_nonce": "<base64>",
    "encrypted_key": "<base64 wrapped DEK and tag>"
  },
  "payload": "<base64 ciphertext and tag>"
}
```

- **Encoding**: one UTF-8 JSON object; binary fields use strict Base64 with exact lengths for the pinned version. Unknown header fields or trailing data are rejected unless the version mapping explicitly permits them.
- **KDF direction**: Argon2id derives a 32-byte key encryption key (KEK) from the entered password and a fresh random 16-byte salt. KDF parameters are pinned by a version mapping and calibrated on supported hardware before any real v1 files exist (OQ-005).
- **Data key**: a random independent 32-byte data encryption key (DEK) generated from OS cryptographic randomness.
- **AEAD direction**: XChaCha20-Poly1305 encrypts the key wrap and payload with separate fresh 24-byte nonces and 16-byte authentication tags. Salt and both nonces are fresh as required; every payload encryption uses a fresh data nonce.
- **Associated data**: deterministic encoding with explicit domain separation for key wrapping versus payload authentication. Published metadata needed for verification is authenticated; mutable wrapping fields are excluded from payload authentication dependencies so rewrap can leave payload ciphertext unchanged.
- **Secrets**: never persist plaintext keys, passwords, or standalone password verifiers. Keep decrypted DEK and payload buffers in memory only as needed and release them promptly.
- **Errors**: authentication failure reports a neutral wrong-password-or-damaged-file message; errors never include keys, password text, decrypted payload, or sensitive file contents.

## Safe Operations

- **Read**: bound file size, JSON nesting, field count, Base64 decoded lengths, and version-specific resources before allocating or decrypting. Reject unsupported versions and malformed fields without modifying the input file.
- **Save**: encode to a temporary encrypted file on the same filesystem as the target, verify it opens and authenticates as the expected profile, flush to durable storage, then replace the target using platform-appropriate safe replacement. Preserve a rollback path until verification succeeds and clean up temporary files afterward.
- **Interrupted save/migration**: leave the last valid target file readable. If verification or replacement fails, roll back and report what failed, whether data was saved, and how to recover.
- **Concurrent writers (engineering default to pin in implementation)**: enforce one writer per profile path using an OS-level advisory lock or equivalent ownership mechanism plus a content-generation check before replacement. A writer that opened before another successful save must fail with a conflict instead of silently replacing newer data. The implementation design must name the exact Windows/Linux lock and replacement behavior.
- **Password rotation**: authenticate with the current password, generate a fresh salt and key-wrapping nonce, rewrap the same DEK, and replace the container only after verification. Payload ciphertext and its data nonce remain unchanged unless the payload itself is re-encrypted; any payload rewrite uses a fresh data nonce. A failed rotation leaves the prior file valid. Older copies and backups retain the passwords used when they were created; rewrapping does not revoke a stolen DEK.
- **Migration**: when a new format version is introduced, decode the supported old version under its pinned mapping, write and verify a new-version temporary container, and replace only after verification. Preserve rollback on failure and reject unknown versions without overwrite. v1 has no predecessor yet; this contract fixes the process before migration is needed.
- **Paths and filenames**: storage treats the path as an opaque user-selected location and supports spaces, Unicode, long names where the OS permits, and copied/renamed files without deriving identity from path text. Device-specific secrets or absolute paths are not embedded in the encrypted profile payload.

## Ownership Boundaries

- `profile-storage` owns container bytes, crypto direction, KDF/parameter pinning, validation, safe replacement, migrations, and writer conflict detection.
- `profiles` owns profile metadata fields and session lifecycle; it calls storage for open/save/rotate/migrate.
- `backups` owns monthly copy scheduling, retention, and restore orchestration; it verifies backups using storage decode/authentication and never deletes unrelated files.

## Verification Strategy

- Synthetic fixtures only: round-trip encode/decode/open; wrong password and tampered header/payload; truncated/oversized/deeply nested/unknown-version containers; unusual filenames and cross-OS copied file paths; interrupted temp write and replace via injectable fault points; stale concurrent writer conflict; failed password rotation and failed migration rollback preserving the old file; cleanup of temporary files; no secrets in error text or logs.
- Interoperability fixtures and KDF calibration measurements must be independently reviewed before real v1 files are declared supported.
- Tests must verify the safe replacement and rollback paths with injected failures, not only happy-path round trips.

## Risks / Trade-offs

- Cryptographic format mistakes are high impact; specialist review and cross-platform fixtures are mandatory before shipping.
- A KDF calibrated on one machine may be too weak or too slow on another; calibration must cover supported Windows/Linux hardware and be pinned.
- A crash during replacement can leave a temporary file; cleanup must be safe and must never delete the last valid profile.
- Concurrent writer detection adds locking complexity across platforms; without it, last-writer-wins could destroy data.
- Older backups and copied files retain earlier passwords and DEKs; user guidance must not promise revocation through rotation.
