# Design: add-ai-assistant

## Context

AI is an optional M1 capability (Q18). It can use a local LLM endpoint or a user-configured external provider with the user's own key. The primary risk is disclosure or silent mutation, not model quality: permissions must be enforced in application code, outbound requests must be explainable, and changes must use the same preview-confirm paths as any other write (Q17). R5.1 adds the AI Chat shell, ten visible granular switches, and neutral static opening copy. No M1 model adapter, permission engine, chat UI, or test exists.

## Goals and Non-Goals

**Goals:**

- Provide a profile-scoped AI Chat with user-controlled provider configuration and no shared service key.
- Enforce granular permissions before assembling context, history, tools, or derived values.
- Show the outbound destination/scope, use bounded Market Data tools, and keep all writes behind exact previews and explicit confirmation with revalidation.
- Handle static localized chat copy, untrusted content, credential boundaries, session isolation, and honest connectivity errors.

**Non-Goals:**

- No autonomous agent, shared API key, hosted account, unrestricted shell/filesystem/network access, silent writes, or model-side permission trust.
- No decision of chat retention or key-storage mechanism (OQ-013) or first supported models/endpoints (OQ-014).
- No live provider requests, real credentials, or protocol-specific transport commitment during this phase.
- No financial calculations; owner capabilities supply approved data and execute confirmed changes.

## Decisions

- **Provider model**: Support a user-configured local LLM endpoint and optional external providers using the user's own credential. Setup instructions explain endpoint, key provisioning, model choice limits, data destination, and how to disable/delete the connection before enabling it. The Rust boundary owns outbound HTTP and secret-bearing configuration; the React/UI never talks to a provider directly. No shared CheapApp key or mandatory account is permitted. Endpoints are explicit user selections validated by scheme/host; an unconfigured assistant sends nothing. Default is disabled/no connected model.
- **Permission model**: Define permission keys for the ten R5.1 switches (profile name, profile currency, income, expenses, transaction comments, account balances, holdings, budget targets, savings reserve, market data) and the broader master-spec groups (birth date, categories, individual transactions, calculated/derived data). All default off/minimal. A dedicated application-code `ContextAssembler` takes the permission snapshot, active session, request type, and tool allowance; it returns only allowlisted fields. It filters conversation history, summaries, selected owner projections, tool inputs, and derived fields. Derived values that would reveal a denied source require explicit permission for the underlying source or are omitted; no aggregate/total loophole. System prompts never replace these checks.
- **Sensitive exclusions**: Passwords, API keys, raw profile bytes, encryption metadata, local file paths, unrelated profile data, unselected conversations, and non-allowlisted settings are excluded before serialization. There is no generic profile dump tool. Logs/diagnostics use metadata such as request id, provider, timing, error category, and permission keys, never prompts containing sensitive fields or raw financial datasets unless a reviewed local debug mode explicitly permits synthetic-only fixtures.
- **Outbound disclosure**: Before sending, show the active provider and the allowed field/group list. If the provider or permission scope changes, refresh this disclosure before the next send. Sending requires an explicit send action each time; cancellation produces no request. Local static UI, static greeting/hint copy, and local validation/error messages make no network calls. The disclosure names the provider and approximate destination without displaying keys.
- **Chat shell and conversation data**: AI Chat replaces the section navigation with a profile-scoped conversation list, New chat, and Back; the header shows the active conversation title. Conversation selection and creation are local; New chat creates an empty conversation entry and new static opening copy. Input uses an inline send arrow and no suggestion-button clutter. R5.1's conversation shape is a reference, not a requirement to hard-code sample messages.
- **Static opening copy**: Keep greeting strings and finance-specific input hints in separate localized pools (Russian/English at launch) owned with Personalization localization. Select one from each pool using an injectable controlled RNG, independently, when a new chat is created; store the selected pair with the conversation and keep it stable across redraws. No personal data, balances, category labels, or model output generates this copy. A test must not assert every draw differs; it asserts membership, independence, stability, and absence of personal data.
- **Bounded tools**: The only planned automatic tool surface is Market Data quotes/market metrics for public instrument or metric identifiers, using existing provider policy, source/freshness labels, cancellation, and no private account quantities. Tool calls still obey permissions and request allowlists. No shell, arbitrary filesystem, arbitrary URL fetch, code execution, or provider credential tool exists. Tool results are untrusted data passed through validation and rendering as inert text.
- **Proposals and apply flow**: The model may return text analysis or a structured proposal limited to registered change types. The UI never applies raw model output. A proposal displays exact before/after values, affected records, and consequences, plus proposal basis. Apply requires explicit user confirmation for that proposal and revalidates session generation, permission snapshot, data revision, target record versions, and owning business rules. The owning capability performs the write through its normal command path. Stale, cancelled, rejected, cross-profile, or already-applied proposals fail visibly without partial mutation. No proposal queue replays after reopen; no silent write exists.
- **Untrusted content**: Model text, tool results, imported text, and chat titles are treated as inert data. Render as escaped plain text or a strictly allowlisted formatting subset; never execute HTML/script/formula-like content, auto-open URLs, or follow file references. Instructions inside content cannot change permissions or call tools; application code decides each action. Prompt-injection checks are part of permission and proposal tests, not only prompt wording.
- **Credentials**: The user key is associated with a provider profile and masked in the UI. It is never included in prompts, conversation history, exports, share PNGs, logs, diagnostics, or error messages; switching provider does not reveal a prior key. Whether the key lives in OS secure storage or a reviewed encrypted-profile mechanism, and how chat history is retained/deleted, is OQ-013; no mechanism is claimed now. First tested models/local endpoints are OQ-014. Both must be documented before release.
- **Session isolation**: Connections, permissions, conversations, and proposal state are bound to the active profile and a monotonic session generation. On logout, close, or profile switch, cancel in-flight requests, clear the visible conversation pane, and reject late responses. Conversations never leak across profiles. Unconfirmed proposals are not replayed; retention rules determine whether any conversation is kept encrypted after close. OQ-013 controls retention details, not isolation.
- **Connectivity and errors**: Validate endpoint/key fields locally; show connection state honestly. Model failures/timeouts/cancellations report whether the request was sent, that no financial change was applied, and how to retry. User input is preserved for correction. A missing/unconfigured model leaves the submitted text in the window with the R5.1 disconnected message and no outbound request.

## Ownership Boundaries

| Capability | Owns | Does not own |
|---|---|---|
| `ai-assistant` | Connection configuration, permission checks/context assembly, provider adapters, AI Chat behavior, static chat copy selection, tool mediation, proposal preview/confirm flow, credential non-disclosure | Profile encryption/session lifecycle, Market Data provider transport/policy, Statement/plan/account mutations, theme tokens, generic locale catalog storage |
| `market-data` | Provider policy, validated market facts, source/freshness, cancellation | AI permissions, chat rendering |
| Owning financial capabilities | Validation and execution of confirmed AI proposals | Model output parsing or provider access |
| `profiles` / `profile-storage` | Session generation, profile isolation, encrypted storage mechanism for settings/conversations if retained | Chat copy, permission policy, proposal UX |
| `personalization` | AI Chat shell frame, theme tokens, locale catalogs, accessibility conventions | AI connection configuration, permissions, conversations |
| `security` project boundary | Threat model, secret exclusions, review requirements | Runtime implementation |

## Data Flow

```text
User message + explicit Send
  -> active profile/session generation check
  -> permission snapshot + ContextAssembler allowlist
  -> outbound disclosure preview (provider + permitted groups)
  -> provider adapter (local/external) with bounded timeout/cancel
     -> optional bounded Market Data tool (validated/public IDs only)
  -> response/tool result validated as untrusted data
  -> plain-text display OR structured proposal
     -> proposal preview (before/after/affected/consequences)
     -> explicit Confirm -> revalidate session/permissions/data/business rules
        -> owning capability normal write command -> result
```

Any profile switch, logout, timeout, cancel, permission change, or data-version change invalidates in-flight work or proposal application as applicable.

## Error Paths and Edge Cases

- No model connected: message remains local with disconnected notice; no network, tool, or write.
- Missing/invalid endpoint or key: field-level local validation; no request; secrets masked and never echoed.
- Permission denied/revoked: excluded data never enters context; disclosure updates; request may still run with allowed fields or be blocked with explanation.
- Tool denied/unavailable: explain unavailability/source/freshness; no arbitrary network fallback or fabricated quote.
- Provider timeout/error/cancel: report outcome honestly; preserve user text; no mutation; retry only on explicit action.
- Model output malicious or malformed proposal: inert text or validation error; no code/URL/file execution; no partial apply.
- Proposal stale/cancelled/cross-profile/already applied: show rejection and current-state guidance; no write or replay.
- Permission change between preview and apply: reject apply and require a fresh preview.
- Profile switch/logout during request: cancel/ignore late response; no conversation leak or destination mutation.
- Retention setting/credential-store unavailable: surface not-configured/unavailable state without writing a plaintext secret or silently dropping required profile behavior.

## Open Decisions and Review Items

- **OQ-013 chat retention and key storage**: Choose encrypted conversation retention/cleanup and credential storage mechanism with security review; never ship plaintext keys/logs. Until decided, specify requirements without claiming a storage design.
- **OQ-014 first supported models and endpoints**: Publish tested local endpoint compatibility and optional external provider setup requirements before release.
- **OQ-004 calendar/time zone**: AI date understanding uses full dates and owner-provided periods; time-zone policy remains with Profiles/Planning.
- **OQ-009 market provider rights**: Any Market Data tool inherits reviewed provider policy; AI cannot expand provider access.
- **Tool and proposal registry**: Define exact registered change types and tool schemas before implementation; unlisted types are rejected, not improvised.
- **Disclosure wording/review**: Security and UX review must verify that provider destination and outbound scope are understandable without overwhelming each message.

## Alternatives Considered

- Trust a system prompt to protect permissions: rejected; application-code assembly is mandatory.
- Send whole encrypted profile/summary context and filter server-side: rejected; denial must happen before transmission.
- Bundle a developer API key or hosted CheapApp AI account: rejected by Q18/master boundary.
- Let AI call arbitrary HTTP, shell, or filesystem tools: rejected; only bounded Market Data tool is planned.
- Apply model-proposed changes directly or queue them for later: rejected by Q17 and profile/session isolation.
- Persist full chat transcripts and keys in plaintext logs/config: rejected by repository/public security rules.
- Use random copy that changes on every redraw or varies by user data: rejected by R5.1 static-copy contract.

## Testing Strategy (Planned)

- Permission matrix tests: every permission key defaults minimal; deny comments/birth date/individual rows/derived values; inspect synthetic outbound payloads for absence and no aggregate leakage; permission revocation before next send.
- Outbound disclosure tests: provider/fields shown, cancellation makes no request, secrets excluded, provider/key switch does not leak prior key.
- Proposal lifecycle tests: exact before/after, explicit confirm, permission/data/session/record version stale rejection, cancel, already-applied, cross-profile, malformed proposal, no replay after reopen.
- Tool tests: only public Market Data IDs, provider policy/freshness pass-through, no arbitrary URL/file/shell access, injection in tool results inert.
- Chat copy tests with injected RNG: independent pools, stable pair per conversation, localized RU/EN, no personal data, no suggestion clutter; do not assert universal variation.
- Isolation tests: A17/A18; in-flight request cancellation on switch/logout; late response rejected; conversations scoped per profile.
- Error tests: unconfigured local message, timeout/cancel/error honesty, key masked and absent from logs/exports/PNG.
- All provider tests use synthetic stubs/recorded fixtures, never live accounts or real financial data. No M1 test has been executed.
