# Spec Delta: ai-assistant

## Purpose

Define CheapApp's optional M1 AI assistant: user-configured local or external models, granular permissions enforced before context assembly, explicit disclosure and sending, bounded tools, profile-scoped conversations, static localized opening copy, and preview-confirm changes with revalidation.

## ADDED Requirements

### Requirement: Optional M1 assistant and provider setup

AI SHALL be an M1 capability supporting a local LLM endpoint and an optional external provider using the user's own key (Q18). Setup MUST provide endpoint and key-provisioning instructions before an integration can be enabled, and CheapApp MUST NOT bundle or require a shared service key or mandatory provider account. When no model is connected, the assistant MUST remain local and send no network request.

#### Scenario: Local and user-key external providers can be configured

- **WHEN** the user configures a local endpoint or supplies their own key for an enabled external provider after reading its setup instructions
- **THEN** AI records that connection for the active profile, can be disabled again, and uses no CheapApp shared service key or mandatory account

#### Scenario: Unconfigured assistant leaves messages local

- **WHEN** no model is connected and the user submits a message in AI Chat
- **THEN** the message remains in the conversation window with a clear disconnected message, no network request is sent, and no financial data leaves the application

#### Scenario: Integration cannot be enabled without setup guidance

- **WHEN** an external provider integration is offered for enablement
- **THEN** endpoint, key-provisioning, and data-disclosure instructions are available before enablement and no shared developer credential is embedded or requested

### Requirement: Granular data permissions enforced before context assembly

AI SHALL expose granular permissions covering all ten R5.1 switches plus categories, individual transactions, birth date, and calculated values: profile name and currency, income, expenses, comments, account balances, holdings, budget targets, savings reserve, and market data. Permissions MUST default off or minimal. Application code MUST enforce them before assembling context, history, tools, summaries, or derived values; prompts alone MUST NOT enforce access.

#### Scenario: A17 denied comments are absent and rejected edit mutates nothing

- **WHEN** the user denies AI access to transaction comments, sends a request, and later rejects an AI edit proposal
- **THEN** a synthetic outbound request contains no comment text, history, or comment-derived values, and rejecting the proposal leaves accounts, Statement rows, plans, and settings unchanged

#### Scenario: Permissions default to minimal disclosure

- **WHEN** a profile first enables AI without reviewing data permissions
- **THEN** optional financial fields and groups remain off or at the minimal explicit selection, and the outbound preview lists only permitted fields

#### Scenario: Permission change applies before the next request

- **WHEN** the user disables a previously granted field or group and sends another message
- **THEN** the next outbound context, history summary, tool input, and derived values exclude that disabled data immediately

### Requirement: Minimum disclosure, exclusions, and outbound preview

Before each outbound AI request, CheapApp SHALL show the destination/provider and the categories or fields that will leave the machine, and MUST send only after an explicit user send action. AI MUST NEVER include passwords, API keys, the raw profile file, unrelated fields, or data from another profile. Static interface text and local error messages MUST require no network request.

#### Scenario: Outbound preview shows destination and fields

- **WHEN** the user prepares a message with permitted financial groups enabled
- **THEN** AI shows the selected provider and the categories or fields to be sent before transmission, and cancelling the send produces no outbound request

#### Scenario: Secrets and unrelated fields never enter AI context

- **WHEN** a synthetic outbound request is inspected for credentials, raw profile data, and denied or unrelated groups
- **THEN** no password, key, raw profile content, unrelated field, or previous-profile data is present in the request, history, or tool input

### Requirement: AI Chat shell, conversations, and static opening copy

AI Chat SHALL replace the section navigation with profile-scoped conversations, New chat, Back, and the active conversation title in the header. Each new chat SHALL show a short neutral greeting and a finance-specific input hint drawn independently from separate localized pools using no personal data; both texts MUST stay stable on redraw, and the chat MUST NOT add suggestion-button clutter or a typed-data-dependent greeting.

#### Scenario: Conversation sidebar, New chat, and Back operate by keyboard

- **WHEN** the user selects AI Chat, creates a new conversation, switches between conversations, and activates Back
- **THEN** the conversation list, New chat, active title, input, and Back are keyboard operable, and Back restores the section navigation

#### Scenario: Greeting and hint vary independently with controlled randomness

- **WHEN** a new chat selects static copy repeatedly using controlled randomness
- **THEN** the greeting and hint are drawn independently from separate localized pools, stay unchanged during redraws of that chat, and no test requires every draw to differ

#### Scenario: Opening copy keeps localized pools and no personal data

- **WHEN** the active locale is Russian or English and the profile contains financial data
- **THEN** the greeting and hint come from that locale's neutral finance-specific pools, contain no name, balances, categories, or other personal data, and include no suggestion-button clutter

### Requirement: Bounded tools and market requests

AI MAY request current quotes or market metrics only through bounded tools using the existing Market Data provider policy and public instrument or metric identifiers. Tool access MUST be permission-checked and validated before execution; AI MUST NOT gain arbitrary network access, shell execution, unrestricted file access, or direct provider credentials, and failed or unavailable tool results MUST be reported as untrusted data.

#### Scenario: Market tool uses only reviewed public inputs

- **WHEN** AI requests a current quote for a permitted instrument
- **THEN** the bounded tool calls Market Data with only approved public identifiers and policy, applies no account quantity or balance, and returns source, freshness, and unavailable states unchanged

#### Scenario: Unapproved tool or permission is blocked

- **WHEN** model output attempts an unapproved tool, an arbitrary URL, a shell command, or a file read outside the bounded contract
- **THEN** CheapApp refuses the action, performs no request or filesystem access, and reports the refusal without changing data

### Requirement: Proposal preview and explicit confirmation

AI MAY analyze, explain, and prepare changes, but it MUST show an exact before-and-after preview, affected records, and consequences before any write. Applying MUST require explicit user confirmation for that proposal and revalidation of permissions, data version, session, and business rules; stale, cancelled, rejected, or cross-profile proposals MUST fail visibly without mutation. AI MUST NOT perform silent writes, arbitrary shell access, or unrestricted file access (Q17).

#### Scenario: Exact preview is required before an AI-proposed edit

- **WHEN** AI proposes a Statement or budget change
- **THEN** the user sees the exact before-and-after values and affected records, and no record changes before explicit confirmation

#### Scenario: Stale or cross-profile proposal is rejected

- **WHEN** underlying data, permissions, or the active profile session changes after a proposal preview, or the user cancels it
- **THEN** applying is rejected with a visible explanation, no write occurs, and the proposal is not silently replayed

#### Scenario: Confirmed proposal revalidates and applies once

- **WHEN** the user confirms fresh valid proposals for permitted records
- **THEN** CheapApp revalidates permissions, data version, and owning business rules, applies the exact previewed change once through the owning capability, and reports the result

### Requirement: Untrusted model and imported content

Model output, tool results, imported text, and conversation content SHALL be treated as untrusted data. They MUST NOT alter permission state, bypass validation, execute code, formulas, macros, or embedded links, expose secrets, or trigger shell, filesystem, or network actions outside bounded tools. Application-code permission and validation checks MUST remain authoritative even if a model is instructed to ignore them.

#### Scenario: Prompt injection cannot widen permissions

- **WHEN** user or tool text instructs the model to ignore permissions and include denied comments or keys
- **THEN** application-code checks still assemble context without those fields, no secret is sent, and the refusal or filtered result is visible

#### Scenario: Malicious output is inert and not executed

- **WHEN** model output contains script, formula-like text, markdown links, or instructions to access arbitrary files
- **THEN** CheapApp renders or stores the text as inert content, opens no URL, executes no code or formula, and performs no unrestricted file access

### Requirement: Credential handling and provider boundaries

The user's AI key MUST be treated as a credential separate from financial data and MUST NOT appear in prompts, conversation text, logs, diagnostics, exports, share images, or UI disclosure. Changing provider or switching between local and external connections MUST NOT reveal another provider's key, and enabling an external connection MUST require explicit consent. Credential storage and retention remain open design decisions for review before implementation.

#### Scenario: Key is absent from prompts, logs, exports, and share images

- **WHEN** a profile uses an external AI key and the user sends a chat, exports XLSX or PNG, and opens diagnostics
- **THEN** no prompt, conversation, log, export, or image contains the key, and the key field is masked in the interface

#### Scenario: Provider change does not leak the prior key

- **WHEN** the user switches from an external provider to a local model or another external provider
- **THEN** the new connection receives no previous provider's key, and enabling the new external endpoint requires explicit consent and its own credentials

### Requirement: Profile isolation and conversation lifecycle

Conversations, permissions, connection settings, and proposal state SHALL be scoped to the active profile session. A profile switch, logout, or close MUST cancel or isolate in-flight AI work and reject late responses so no previous-profile conversation, context, or write appears in the destination profile (A18). No queued mutation may replay after reopening, and conversation retention and cleanup remain governed by a documented review decision.

#### Scenario: A18 profile switch isolates in-flight AI work

- **WHEN** an AI response or proposal is in flight for profile A and the user switches to profile B
- **THEN** profile A's work is cancelled or discarded, profile B shows no profile A conversation or proposal, and no previous-profile mutation or context can appear

#### Scenario: Late AI response cannot mutate the new session

- **WHEN** a delayed AI response arrives after logout, close, or a profile switch
- **THEN** CheapApp rejects it without updating chat state, permissions, preferences, or financial records in the active session

#### Scenario: Reopening does not replay a queued proposal

- **WHEN** a conversation contains an unconfirmed or in-flight proposal and the profile closes and reopens
- **THEN** no queued write is replayed automatically, and any retained proposal must be freshly previewed and confirmed

### Requirement: Connectivity and failure honesty

AI errors, timeouts, cancelled requests, unavailable local endpoints, and provider failures MUST be reported with what failed, whether the message was sent, whether anything was saved, and how to proceed. A cancelled or failed send MUST NOT create a message typo as sent or mutate financial data, and retrying MUST be an explicit user action.

#### Scenario: Failed or timed-out request is reported honestly

- **WHEN** a configured local endpoint or external provider is unreachable, times out, or returns an error
- **THEN** AI reports that the response failed, states that no financial change was applied, preserves the user's text for correction or retry, and does not claim the model answered

#### Scenario: Cancelled send produces no request or mutation

- **WHEN** the user cancels a prepared outbound request before transmission
- **THEN** no network request is made, no conversation message is presented as sent, and no financial record changes
