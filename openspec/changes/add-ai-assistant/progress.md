# Progress: add-ai-assistant

- **Change ID**: `add-ai-assistant`
- **Phase**: `in progress`
- **Timestamp**: `2026-12-25T23:03:35+05:00`
- **Objective**: Author the R5.1 AI Assistant delta specification and supporting change documents for optional provider setup, explicit permissions/disclosure, bounded tools, previewed proposals, untrusted-content handling, and profile isolation without implementing product code.

## Last verified result

All required change artifacts are authored and per-change strict validation passes. No AI connection, permission engine, chat UI, provider adapter, credential storage, or M1 tests exist.

## Work completed

- Authored `proposal.md`, `design.md`, `tasks.md`, `README.md`, and `specs/ai-assistant/spec.md`.
- Preserved `Q17`/`Q18` and `A17`/`A18`: optional local endpoint or external provider using a user-supplied key, setup guidance and explicit enablement before use, disabled by default, no shared CheapApp key or mandatory account, and no request when unconfigured.
- Defined AI Chat as the sixth destination replacing section navigation with conversation list/New chat/Back/header title; greeting and input-hint pools are separate, localized, selected independently through an injectable controlled RNG, stable per conversation, and never personalized.
- Defined profile-scoped permissions covering all ten R5.1 switches and master-spec categories, individual transactions, birth date, and calculated values as relevant; default off/minimal; enforced in application code before context, history, tools, summaries, or derived values; revocation applies to the next request.
- Defined outbound provider/field disclosure before explicit send, cancel sends nothing, secrets and unrelated fields are excluded, keys never enter prompts/logs/exports/PNG/conversations, and provider switching does not reveal another key.
- Defined no shell, arbitrary filesystem/URL/code tools, or unbounded network access; bounded Market Data tools use public identifiers and reviewed provider policy; unapproved tools and malicious tool results are blocked or inert.
- Defined structured proposal preview with exact before/after values, affected records, consequences, and explicit confirm/cancel; apply-time revalidation of session, permissions, data version, record versions, and owning business rules; stale/cancelled/already-applied/cross-profile proposals mutate nothing; no replay after reopen; model output rendered inert and prompt injection ignored for permission changes.
- Left credential-storage/chat-retention (`OQ-013`) and first tested endpoints/models (`OQ-014`) open for human resolution before provider release. Shortened the overlong permission requirement before validation.

## Files changed in this step

- `openspec/changes/add-ai-assistant/proposal.md`
- `openspec/changes/add-ai-assistant/design.md`
- `openspec/changes/add-ai-assistant/tasks.md`
- `openspec/changes/add-ai-assistant/README.md`
- `openspec/changes/add-ai-assistant/specs/ai-assistant/spec.md`
- `openspec/changes/add-ai-assistant/progress.md` (this file)

## Exact commands and outcomes

- `npm run openspec -- validate add-ai-assistant --type change --strict --no-interactive` - passed ("Change 'add-ai-assistant' is valid") after shortening the permission requirement.
- Final global validation and counts are recorded in the Phase 5 verification entry after all 17 changes are reconciled.

## Task IDs touched

All tasks in `tasks.md` remain planned and unchecked; this pass authored documentation only.

## Skipped checks and reasons

- AI implementation, provider integration tests, credential storage, and live API calls are skipped because Phase 5 authorizes documentation only and OQ-013/OQ-014 remain open.
- Synthetic permission/proposal/injection tests are planned, not executed.

## Open risks and next action

Credential storage/retention and tested endpoints remain unresolved; permission enforcement, derived-value leakage, prompt injection, stale-proposal rejection, and provider-switch redaction need implementation and adversarial tests. Next: reconcile project/traceability/memory documents, run global validation and counts, and stop for human review before any Git action.

## Phase 5 final verification (2026-12-26)

- Documentation-only reconciliation for this change is complete: all five required artifacts exist, R5.1 ownership and acceptance boundaries are recorded, and no M1 code, live provider call, native smoke, archive, or M1 implementation test was run.
- `npm run validate:specs` passed 17/17 (`Totals: 17 passed, 0 failed (17 items)`) across 85 required artifacts, 182 requirements, and 433 scenarios. Static audit found no missing artifacts or scenario coverage, no requirement body over 500 characters (maximum 497), no Cyrillic authored documentation, and no broken local Markdown links.
- `npm run typecheck`, `npm run lint`, `npm test` (2 files, 28 tests), and `npm run build` (16 modules transformed) passed; `cargo fmt --check`, `cargo check`, and `cargo clippy -- -D warnings` passed; `cargo test` discovered 0 tests, expected for the B0 shell. These are existing B0/tooling checks, not M1 implementation tests.
- Automated native B01–B04 smoke, real offline launch, resize/close, and Arch Linux/Ubuntu checks remain NOT RUN; the owner-reported manual Windows blank-window observation remains separate. All implementation tasks remain unchecked; human review is required before any Git action.
