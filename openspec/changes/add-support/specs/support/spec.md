# Spec Delta: support

## Purpose

Define CheapApp's optional, disable-able voluntary support placements: non-blocking themed Home and conditional Planning banners, service and destination boundaries, user-initiated reminder disable confirmation, accessibility, and privacy without paid gates or automatic payments.

## ADDED Requirements

### Requirement: Optional voluntary support without feature gates

Voluntary support SHALL be available in M1 from launch (Q19), optional for every profile, and MUST NOT gate, delay, degrade, or unlock any budgeting feature, data access, theme, export, or backup. CheapApp MUST NOT create subscriptions, paid tiers, automatic payments, unsolicited modals or notifications, or financial transactions, and all core behavior MUST work with support hidden.

#### Scenario: Every core feature works without support

- **WHEN** support reminders are disabled or no support destination is approved
- **THEN** Statement, Accounts, Planning, Budget Summary, Dashboard, Settings, backups, imports, exports, themes, and AI continue without a paid gate, prompt, or reduced capability

#### Scenario: Support never creates unsolicited contact or payment

- **WHEN** the profile opens, a month closes, actual delta changes, or the application runs in the background
- **THEN** CheapApp opens no unsolicited support modal or notification, starts no payment, sends no external message, and changes no financial record

### Requirement: Home support placement and share coexistence

Home SHALL present eligible support content as a non-blocking themed region with service actions arranged horizontally. When support is hidden or ineligible, no support content or empty placeholder may remain, and Dashboard's share control MUST remain available. Support owns the banner content and rendered height; Dashboard owns the share square, preview, and share geometry.

#### Scenario: Home support actions remain horizontal

- **WHEN** eligible support content renders on Home in a narrow or standard window
- **THEN** the support heading and service actions remain readable within the horizontal region without becoming a vertical service stack that displaces personal or market content

#### Scenario: Hiding support leaves no support placeholder

- **WHEN** the user disables support reminders and returns to Home
- **THEN** no support content or empty support placeholder remains, Dashboard's share control stays available, and the personal and market sections keep their positions

### Requirement: Planning support eligibility and useful fallback

Planning SHALL show a support placement only when the selected month's complete actual delta is positive, strictly exceeds the complete actual delta of the immediately previous calendar month, the comparison is complete, and the profile has support reminders enabled. Otherwise Planning MUST show no support placement and MUST preserve its useful non-promotional summary content without inventing comparison data.

#### Scenario: A19 eligible Planning banner disappears after disabling reminders

- **WHEN** current actual delta is positive at 500 and exceeds the complete previous month's 200, so the Planning banner is initially eligible, and the user confirms disabling support reminders
- **THEN** the eligible Planning support banner and all other support placements disappear while the summary remains useful and financial data is unchanged

#### Scenario: Equal, negative, or missing previous delta suppresses support

- **WHEN** current actual delta is zero or negative, equals the previous complete delta, or the previous month's comparison is missing or incomplete
- **THEN** Planning shows no support placement, fabricates no previous delta, and preserves the normal planning summary

#### Scenario: Disabled reminders suppress the Planning placement

- **WHEN** the positive and increasing delta conditions are met but support reminders are disabled for the profile
- **THEN** no Planning support placement renders and the summary remains available

### Requirement: Planning support layout within the page

When eligible, the Planning support region SHALL sit alongside the lower summary/allocation area without replacing totals, tables, or charts. It MUST use the R5.1 composition: heart glyph and heading on the left, with the selected service actions stacked vertically on the right. Long localized headings and service labels MUST wrap without overlapping controls or causing page-wide horizontal overflow.

#### Scenario: Planning banner keeps heading and services in separate columns

- **WHEN** an eligible Planning support region renders with Boosty, DonationAlerts, and Ko-fi selected
- **THEN** the heart glyph and heading occupy the left side, the three service actions stack vertically on the right, and totals and pies remain visible and unchanged

#### Scenario: Long localized heading wraps within the banner

- **WHEN** Russian or English support copy is longer at the current window width or zoom level
- **THEN** the heading wraps inside the left column, the action stack remains operable, and the page gains no horizontal overflow

### Requirement: Service selection and unresolved destinations

CheapApp SHALL allow Boosty, DonationAlerts, and Ko-fi to be selected or hidden independently from whether a reviewed recipient URL is configured (OQ-015). The application MUST NOT invent, guess, or derive a payment URL. A service without an approved destination MUST remain unavailable without an active link; a configured service MUST open only after an explicit user activation and MUST NOT include financial state or profile identifiers in its URL.

#### Scenario: Unconfigured service has no invented link

- **WHEN** a support service is listed but no reviewed recipient URL has been configured
- **THEN** the service is shown as unavailable or omitted without an active external link, and no guessed URL or payment action is generated

#### Scenario: Configured service opens externally only on activation

- **WHEN** a reviewed recipient URL is configured and the user explicitly activates its support action
- **THEN** CheapApp asks the system to open that external destination without appending balances, Statement data, profile identifiers, or tracking parameters, and no in-app payment occurs

#### Scenario: Service visibility is independent from destination availability

- **WHEN** the user hides one service while another remains selected or configures a destination for a previously hidden service
- **THEN** each service's visibility and destination state change independently, and no unavailable destination becomes an active link

### Requirement: User-initiated reminder preference and confirmation

Settings SHALL let the user disable support reminders through a simple confirmation initiated by that user. Cancelling the confirmation MUST keep the current preference and placements; confirming MUST persist the disabled preference for the active profile and immediately remove every support placement. Enabling reminders again MUST NOT create a modal or unsolicited prompt, and preferences MUST stay isolated per profile.

#### Scenario: Cancelling disable confirmation keeps reminders

- **WHEN** support reminders are enabled and the user opens the disable confirmation and cancels
- **THEN** the preference remains enabled, eligible Home and Planning placements stay visible, and no preference write occurs

#### Scenario: Reminder preference is isolated per profile

- **WHEN** profile A disables support reminders and the user switches to profile B where reminders remain enabled
- **THEN** profile A shows no support placements while profile B keeps its own enabled preference and placements

### Requirement: Support accessibility and theme integration

Support regions, service actions, and Settings controls SHALL be keyboard operable, expose accessible names and roles, remain legible without color alone, and honor reduced motion and zoom. Copy MUST be localized through semantic keys in Russian and English; service brand names may remain unchanged. Support styling MUST use the active profile theme tokens and MUST NOT introduce remote assets, third-party tracking pixels, or decorative motion that ignores reduced-motion preferences.

#### Scenario: Support actions are keyboard and screen-reader operable

- **WHEN** a keyboard-only or screen-reader user reaches a support placement in any theme
- **THEN** each available service action has an accessible name and visible focus, unavailable services are distinguishable by text rather than color alone, and activation requires explicit user action

#### Scenario: Support copy localizes and themes without remote assets

- **WHEN** the user switches between Russian and English or among the five themes
- **THEN** support headings and explanatory text use localized semantic strings, service names remain recognizable, styles follow the active theme, and no remote asset or tracking request is required

### Requirement: Support privacy and no automatic external transmission

Rendering support placements, reading eligibility, or changing service visibility MUST NOT send a network request to a support provider or transmit any financial state, profile metadata, or usage event. Support destinations MUST remain external pages opened only by explicit user action, and CheapApp MUST NOT process payments, record contributions, or receive provider callbacks.

#### Scenario: Rendering support makes no provider request

- **WHEN** Home or Planning renders an eligible or ineligible support placement while the network is observable
- **THEN** rendering sends no request to Boosty, DonationAlerts, Ko-fi, or any support-related endpoint and embeds no remote image, script, or pixel

#### Scenario: External support activation carries no financial state

- **WHEN** the user activates a configured support service
- **THEN** the outbound destination is a plain reviewed URL with no balance, transaction, plan, reserve, profile name, email, or AI data, and CheapApp records no payment or contribution in the profile
