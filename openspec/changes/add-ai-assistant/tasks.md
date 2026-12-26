# Tasks: add-ai-assistant

All tasks are planned M1e work and remain unchecked. No AI connection, permission engine, chat UI, provider adapter, credential storage, or M1 test exists during this Phase 5 documentation pass.

## 1. Provider setup and credential boundaries

- [ ] 1.1 Define the local/external connection configuration, provider setup instructions, explicit enable/disable flow, and disabled default; verify no shared service key or mandatory account and no network request when unconfigured.
- [ ] 1.2 Implement endpoint validation and a local/external provider adapter through the Rust boundary with timeout, cancellation, and plain-text/structured response handling; verify invalid config fails locally.
- [ ] 1.3 Implement key masking, redaction, and exclusion from prompts, logs, chat, exports, PNG shares, and diagnostics; verify provider switching does not reveal another key.
- [ ] 1.4 Resolve and document OQ-013 (credential storage/chat retention) and OQ-014 (tested first models/endpoints) before releasing any provider integration; verify review evidence exists.

## 2. Permissions and outbound disclosure

- [ ] 2.1 Implement all R5.1/master permission keys with default-off/minimal defaults and profile-scoped state; verify every group can be independently enabled and disabled.
- [ ] 2.2 Implement application-code ContextAssembler enforcement before context, history, tools, summaries, and derived values; verify A17 denied comments never leave and no aggregate/derived loophole exists.
- [ ] 2.3 Implement outbound provider/field disclosure and explicit send/cancel semantics; verify cancelling sends nothing and secrets/unrelated fields are excluded.
- [ ] 2.4 Verify permission revocation applies to the next request immediately and profile switches do not carry grants to another profile.

## 3. AI Chat, static copy, and tools

- [ ] 3.1 Implement profile-scoped conversation list, New chat, Back, header title, input, inline send arrow, and unconfigured local message; verify keyboard access and no suggestion-button clutter.
- [ ] 3.2 Implement separate localized greeting and input-hint pools with injectable controlled selection stored per conversation; verify independent stable selection, no personal data, and no flaky all-different assertion.
- [ ] 3.3 Implement bounded Market Data quote/metric tool using public identifiers and provider policy; verify no account quantities or arbitrary network access.
- [ ] 3.4 Verify unapproved tools, arbitrary URLs, shell commands, arbitrary file reads, and malicious tool results are blocked or rendered inert.

## 4. Proposals, untrusted content, and isolation

- [ ] 4.1 Implement structured proposal preview with exact before/after values, affected records, consequences, and explicit confirm/cancel; verify raw model output never writes directly.
- [ ] 4.2 Implement apply-time revalidation of session, permissions, data version, record versions, and owning business rules; verify stale, cancelled, already-applied, and cross-profile proposals mutate nothing.
- [ ] 4.3 Render model output and imported text as inert plain text/allowlisted formatting and ignore embedded instructions to change permissions or execute content; verify prompt-injection and malicious-output tests.
- [ ] 4.4 Verify A18 profile-switch cancellation, late-response rejection, no queued replay after reopen, and conversation isolation; verify retention behavior matches the reviewed OQ-013 decision.
- [ ] 4.5 Implement honest unconfigured/error/timeout/cancel states that preserve user text and correct any unsent/sent claim; verify no false answer or mutation.

## 5. Verification and review

- [ ] 5.1 Add synthetic permission-matrix, outbound-payload, disclosure, chat-copy, bounded-tool, proposal-lifecycle, injection, credential-redaction, isolation, and error tests; use stubs/fixtures only, never live provider accounts or real data.
- [ ] 5.2 Verify all ten R5.1 switches and master-spec permissions map to tested enforcement paths; verify A17 and A18.
- [ ] 5.3 Update traceability, architecture, security, design-system, memory, and setup documentation with actual evidence only; do not mark proposed code or tests as run.
- [ ] 5.4 Run strict OpenSpec validation after implementation documentation updates and stop for human review before any Git action, staging, commit, push, or archive.
