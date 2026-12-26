# Proposal: add-ai-assistant

## Why

CheapApp's AI features belong to M1 but must remain optional, privacy-bounded, and never silent writers (Q17, Q18). Users need help understanding their finances and preparing edits through a local model or an external provider they configure themselves, while denied data must never reach a model and proposals must be revalidated before applying. A17 and A18 require concrete permission, preview, and profile-isolation behavior, and Phase 5 adds the R5.1 chat shell, ten data switches, and static localized opening copy.

## What Changes

- Define optional M1 AI with local endpoint or user-key external provider setup, no shared service key, and local-only behavior when unconfigured.
- Define granular, default-minimal data permissions covering the ten R5.1 switches and the master-spec fields, enforced in application code before context, history, tools, summaries, or derived values are assembled.
- Define explicit disclosure of provider and outbound fields, forbidden secrets, bounded Market Data tools, and no arbitrary shell, filesystem, or network access.
- Define AI Chat's conversation sidebar, New chat, Back, header title, neutral localized greeting/hint pools selected independently with controlled randomness and stable on redraw, and unconfigured local messages.
- Define exact before/after previews, explicit confirmation, revalidation, stale/cancelled/cross-profile rejection, and prohibition of silent writes or queued replay.
- Define untrusted output handling, credential boundaries, profile isolation, retention review points, and honest connectivity errors.
- Do not implement model adapters, permissions, chat UI, prompts, credential storage, or tests during this Phase 5 documentation change.

## Capabilities

### New Capabilities

- `ai-assistant`: Optional local/external AI connection, granular permissions, outbound disclosure, bounded tools, profile-scoped conversations, preview-confirm proposals, and credential/error safety.

## Non-Goals

- No shared CheapApp service key, hosted account, autonomous agents, arbitrary tool execution, shell access, unrestricted file access, or silent writes.
- No claim that a system prompt enforces privacy; application code owns enforcement.
- No live model requests, real credentials, or provider-specific protocol commitment at B0.
- No decision of chat retention, credential storage mechanism, or first supported models/endpoints; those remain OQ-013 and OQ-014.

## Dependencies

- Owner decisions Q17 and Q18; acceptance examples A17 and A18; master specification section 7.15; Phase 5 R5.1 chat and permission switches.
- `add-profiles` and `add-profile-storage` for profile isolation and session generations.
- `add-market-data` for bounded quote and market-metric tools with provider policy and freshness.
- `add-personalization` for AI Chat's sidebar exception, localization pools, and accessible themes.
- Owning capabilities for previewed writes: `add-statement`, `add-planning`, `add-categories`, `add-accounts`, and `add-currencies`.
- Open items OQ-013 (chat retention and key storage), OQ-014 (first supported models/endpoints), OQ-004 (period dates), and OQ-003 locale coverage for Russian and English.

## Impact

Future M1e work adds AI Chat, provider adapters, permission enforcement, tool mediation, proposal previews, and credential handling. All AI operations remain optional and profile-scoped. This documentation change updates OpenSpec, project architecture/security/design documents, traceability, and memory only; no live provider calls or tests occur now.
