# Tasks: add-profile-storage

All tasks are planned M1a work and remain unchecked. No profile-storage code exists at B0.

## 1. Versioned container and crypto contract

- [ ] 1.1 Record the v1 version mapping for header field names, Base64 encoding, algorithm identifiers, input encoding, nonce/tag lengths, and KDF parameters; submit it for OQ-006 specialist review before encoding real files. Verify the mapping with review notes and fixed test vectors.
- [ ] 1.2 Select maintained reviewed Argon2id and XChaCha20-Poly1305 Rust libraries, confirm licenses and Windows/Linux support, and measure KDF costs before freezing OQ-005 parameters. Verify benchmark results and dependency review.
- [ ] 1.3 Implement strict container encode/decode with deterministic domain-separated associated data for key wrap and payload. Verify with round-trip, tampered metadata, wrong domain, truncated, and malformed fixtures.
- [ ] 1.4 Ensure fresh OS randomness for salts, DEK, and nonces; keep plaintext key and password buffers short-lived and out of logs. Verify with code review and secret-scanning assertions on error output.

## 2. Defensive reads and error boundaries

- [ ] 2.1 Enforce size, nesting, field, Base64 length, supported-version, and resource limits before expensive decode or KDF work. Verify with oversized, deeply nested, invalid Base64, and unknown-version fixtures.
- [ ] 2.2 Return neutral wrong-password-or-damaged-file errors that expose no payload, key, or password text. Verify with wrong-password and corrupted-container tests and inspect logs for leakage.
- [ ] 2.3 Reject unsupported versions and damaged inputs without creating, truncating, or replacing the input file. Verify with filesystem assertions before and after failed opens.

## 3. Safe replacement and concurrency

- [ ] 3.1 Implement same-filesystem temporary encrypted writes, verification of the temporary container, durable flush, platform-appropriate replacement, rollback, and temporary-file cleanup. Verify with fault injection at each step and confirm the last valid file remains openable.
- [ ] 3.2 Implement explicit "what failed, whether data was saved, and next action" errors for save and migration failures. Verify error messages against test expectations.
- [ ] 3.3 Implement single-writer ownership and stale concurrent-writer detection; reject a writer that would overwrite a newer successful save. Verify with two simultaneously open synthetic sessions and a forced stale write conflict.
- [ ] 3.4 Test unusual filenames, Unicode and spaces, renamed files, and copied files across Windows/Linux path conventions without losing profile identity. Verify with synthetic fixtures and path tests.

## 4. Password rotation and migration

- [ ] 4.1 Implement password change by authenticating the old password, generating fresh salt and wrapping nonce, rewrapping the same DEK, verifying the new container, and replacing safely. Verify payload ciphertext remains unchanged unless re-encrypted and new password opens the file.
- [ ] 4.2 Test failed password rotation and confirm the old password still opens the last valid file. Verify with injected write, verification, and replacement failures.
- [ ] 4.3 Test A15 semantics: new password opens the current file, original password fails on the new header, and older copies/backups remain openable with their original password. Verify with synthetic container and backup copies.
- [ ] 4.4 Implement versioned migration with verified temporary output and rollback, rejecting unsupported versions without overwrite. Verify with a synthetic older-version fixture and injected migration failure; record that no older public format exists yet.
- [ ] 4.5 Document rotation and copy limitations: older copies keep earlier passwords, rewrapping cannot revoke a stolen DEK, and recovery is not guaranteed. Verify documentation review.

## 5. Checks, documentation, and review

- [ ] 5.1 Obtain independent security review of the container design, KDF calibration, safe replacement, concurrency mechanism, and rollback before supporting real v1 files.
- [ ] 5.2 Add interoperability fixtures and cross-platform round-trip checks; run Rust unit and integration tests with synthetic data only.
- [ ] 5.3 Update traceability, memory, roadmap, and project documentation with actual evidence when implementation begins.
- [ ] 5.4 Run strict OpenSpec validation for this change and the global command after edits; stop for human review without committing, pushing, or archiving.
