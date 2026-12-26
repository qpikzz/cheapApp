# Design: add-support

## Context

Support is an optional M1 launch capability (Q19), implemented as themed non-blocking placements rather than a payment system. Phase 5 R5.1 defines the Home row shared with the square share control and a conditional Planning banner when the selected month's actual delta is positive and exceeds the immediately previous complete month's delta. Recipient URLs remain unresolved (OQ-015) and must not be invented. No support UI, payment link, preference storage, or test exists at B0.

## Goals and Non-Goals

**Goals:**

- Keep support voluntary, non-blocking, and never connected to feature access.
- Define Home placement, its coordination with the share control, and Planning eligibility/layout precisely.
- Keep service visibility independent from reviewed recipient URLs and open only on explicit user action.
- Provide per-profile reminder preference with a user-initiated disable confirmation, honest fallbacks, accessibility, localization, and local-only privacy.

**Non-Goals:**

- No subscriptions, paid tiers, feature gates, payment processing, contribution accounting, tax receipts, or provider callbacks.
- No invented URLs, automatic external launch, unsolicited notifications/modals, remote assets, or financial state transmission.
- No calculation ownership: Budget Summary/Planning own deltas/completeness; Dashboard owns the share preview.
- No M1 implementation during this documentation phase.

## Decisions

- **Voluntary placement only**: Support content is always optional and independent of all capabilities. Enabling/disabling support changes only placement visibility and preference; it never affects themes, exports, backups, AI, data entry, or planning. Unsolicited dialogs and OS notifications are prohibited; only user navigation renders placement.
- **Eligibility input contract**: Support consumes owner-supplied values: selected month's complete actual delta (`current_delta`), immediately previous calendar month's complete actual delta (`previous_delta`), completeness flags for both, and a resolved month key. Budget Summary owns actual delta; Planning/calendar owns period identity and closure. If either delta is incomplete or the comparison month is unavailable, eligibility is false. When all inputs are complete, eligibility requires `current_delta > 0`, `current_delta > previous_delta`, and `reminders_enabled`. Support must not re-derive deltas from Statement rows or infer missing previous months as zero.
- **Planning fallback**: Ineligible or disabled support renders no support region. Planning retains its normal summary/allocation area; R5.1 does not replace that useful content with promotional copy. The planning summary should not be reduced to an empty space when support is absent.
- **Home composition and share coordination**: On Home, the support banner and Dashboard's share button occupy one row. With R5.1 geometry, the support region takes the flexible left/wide cell and the share control is one square button on the right. Support owns the rendered banner height/content and exposes its natural height; Dashboard owns the share button, content, preview, and clearing. The share square's width and height match the rendered support banner height, the whole square is the sole action, and there is no nested share icon/button. When support is hidden/ineligible/absent, Dashboard reflows the row with the share control still available (for example, at a documented standalone square size/row) and no empty support placeholder. Height changes from theme font metrics, Russian/English wrapping, zoom, or resize trigger a remeasure; avoid feedback loops by measuring one row direction and rounding consistently.
- **Home content**: Home support actions stay horizontal and non-blocking, with the heading and selected services fitting within the row; selection is limited to approved services. Long localized copy wraps within the support region. No modal, popover, or expandable payment UI is required for MVP.
- **Planning eligibility and test anchor**: With current delta 500 and previous complete delta 200, the banner is eligible before user disable; after confirmed disable, all support placements disappear (`A19`). Equality (`200` vs `200`), non-positive current delta, missing/incomplete previous comparison, or disabled preference all suppress the placement. The immediate previous calendar month is not "last month with data"; missing previous month stays missing.
- **Planning layout**: When eligible, the support region sits adjacent to the lower summary/allocation area, not above or inside tables/pies, and never redistributes totals. Its internal grid places heart glyph plus heading on the left and a vertical stack of selected service actions on the right. At narrower widths/zoom, the left heading wraps; it does not push the supports under the heading or hide totals. Layout tokens are theme-aware and local.
- **Services and destinations**: Define service records for Boosty, DonationAlerts, and Ko-fi split into (a) visibility/selection and (b) reviewed destination state. Visibility can be on while destination is unresolved; the action then appears unavailable/disabled with an explanation and no link. No default URL is present. Only reviewed HTTPS destinations may be activated; opening uses the OS external-launch boundary after explicit click and never appends profile/balance/transaction/plan/device identifiers or tracking parameters. No in-app web view, payment form, callback, or embedded provider script/pixel.
- **Disable confirmation**: Settings exposes a support reminder switch. User turning it off receives a simple confirmation naming that all placements will be hidden; cancel writes nothing, confirm persists disabled per profile and immediately hides Home/Planning placements. Re-enabling requires no modal. The switch's label/control activates once as defined by Personalization. The preference is a profile setting, isolated across profiles.
- **Localization and accessibility**: All support prose uses semantic localized keys in Russian and English; service brand names remain as recognizable brand labels. Heart glyphs are decorative with accessible hidden semantics where appropriate, while headings and actions are properly labeled. Unavailable status includes text/icon, not color alone. Keyboard focus reaches each available action, unavailable items are skipped or explained accessibly, and reduced motion disables any hover/ornament transitions. All theme tokens follow Personalization contrast rules.
- **Privacy boundary**: Support rendering and eligibility evaluation are completely local and perform no network requests, including no remote fonts/images/scripts/pixels or provider metadata pings. External destination activation is the only network-adjacent action and is handled by the system browser/opener, not by embedding provider content. CheapApp records no contribution/payment and makes no claims about provider handling.

## Ownership Boundaries

| Capability | Owns | Does not own |
|---|---|---|
| `support` | Eligibility policy consuming owner deltas/completeness, support service selection/destination state, support placement content, preference meaning and disable confirmation (with Settings chrome from Personalization), privacy/local-only behavior, Home/Planning placement layout | Actual delta calculations, planning summary values, share preview/PNG encoding, generic theme tokens, Settings frame, profile storage |
| `dashboard` | Home composition, share control square/geometry, preview content and clearing, all Home/market block order | Support eligibility, service URLs, reminder preference |
| `budget-summary` | Actual delta and completeness values, comparison-related owner calculations | Support eligibility, placements |
| `planning` | Previous calendar month identity/closure and summary/allocation area; provides an adjacent placement slot | Deciding support eligibility or URLs |
| `personalization` | Theme tokens, Settings structure, label-click semantics, locale catalog framework, accessibility conventions | Support placement truth or service destinations |
| `profiles` / `profile-storage` | Per-profile preference persistence and switch isolation | Support content/layout |

## Data Flow

```text
Budget Summary / Planning owner projections (read-only)
  -> current/previous complete delta + month identity
  -> Support eligibility = reminders_enabled AND complete AND current > 0 AND current > previous
  -> Home placement (if enabled) + natural banner height -> Dashboard share square height
  -> Planning placement (if eligible) in adjacent lower slot
  -> explicit service click -> resolve reviewed HTTPS destination -> system external opener
     (plain URL, no financial/profile parameters; no callback into CheapApp)
```

No data leaves the app for rendering eligibility. Preferences are written to the active profile with a session generation; logout/switch clears visible support state and rejects late preference saves.

## Error Paths and Edge Cases

- Missing/incomplete previous month delta, first tracked month, or incomplete current delta: eligibility false, no Planning placement, normal summary remains. Never invent comparison data.
- Actual delta equals previous or is zero/negative: no placement.
- Reminders disabled after banner visible: confirmation confirm hides all placements immediately; cancel leaves them and writes nothing.
- Profile switch with different reminder preferences: destination renders only its own preference; old profile data/preferences do not leak.
- Service visibility enabled without destination: show unavailable/disabled state with no invented link; never open a blank/temporary URL.
- Destination reviewed but service hidden: no active action on that service.
- User cancels external opener or no browser/OS association: report launch failure locally, unchanged financial state; no retry loop or automatic fallback URL.
- Very long localized heading, extreme window width, zoom, or all three services selected: actions remain reachable by wrapping within their column and no page-wide overflow occurs; the share square still matches row height.
- Hidden/unavailable support on Home: share control remains operable; no empty placeholder occupies layout.
- Provider/site unavailable: outside CheapApp; no polling/status tracking and no contribution recorded.

## Open Decisions and Review Items

- **OQ-015 donation destinations and providers**: Recipient URLs for Boosty, DonationAlerts, and Ko-fi are unresolved. Services may be specified and selected but must not become active links until a reviewed HTTPS destination is recorded; no URL is invented in design or code.
- **Where destination configuration lives**: If future implementation stores approved destinations as release configuration or encrypted profile settings, review allowlist/validation and ensure no arbitrary third-party URL injection. No configuration is approved now.
- **OQ-003 locale coverage**: Russian and English launch strings are specified via semantic keys; additional locales remain future.
- **OQ-004 period identity**: The previous calendar month and completeness boundaries use Planning/Profile policy; support does not define close time zones.
- **Share height measurement**: Confirm one-way measurement from support row to share square avoids resize loops in the eventual webview; the requirement is exact rendered-height equality, not a specific CSS trick.
- **No support payment mechanics**: Payment/subscription/receipt support is not planned; future scope would need separate approval.

## Alternatives Considered

- Modal, toast, or OS notification reminders: rejected as unsolicited/blocking.
- Embedded payment iframe/webview or stored card data: rejected; adds security/compliance scope and violates no in-app payment direction.
- Paid features/subscriptions: rejected by Q19 and product non-goals.
- Hard-code donation URLs from R5.1 or examples: rejected; OQ-015 unresolved and URLs must be reviewed.
- Recalculate deltas inside Support or approximate missing previous month as zero: rejected; duplicates formulas and fabricates eligibility.
- Share button taking over when support hidden: rejected; sharing remains independently available without support placeholder.
- Auto-open support destination or hide Home layout: rejected; explicit user action and non-blocking placement only.

## Testing Strategy (Planned)

- Eligibility unit tests: positive increasing current/previous values; equality; zero/negative current; missing previous month; incomplete current/previous; first tracked month; disabled preference. Include A19 sequence.
- Placement tests: Home horizontal layout; support hidden leaves share available; sharing row with no empty gap; two banner heights produce two matching share squares; entire square opens preview; no nested action.
- Planning tests: eligible banner placement does not displace totals/pies; heart + heading left and three services stacked right; long RU/EN copy at narrow/wide widths/zoom; no placement when ineligible; normal summary retained; Home horizontal actions remain horizontal.
- Service/destination tests: visibility independent from URL; unresolved URL never renders link; explicit click uses plain reviewed URL with no financial/profile parameters; hidden service no action; opener failure reports locally; no callback/payment record.
- Preference tests: cancel keeps enabled; confirm persists disabled and hides all placements; per-profile isolation; re-enable no modal.
- Privacy tests: instrumentation confirms no network request or remote asset during render/eligibility/service selection; no third-party pixel/script.
- Accessibility/localization tests: keyboard/reachable actions, visible focus, accessible names, unavailable text cues, reduced motion, theme token use, RU/EN semantic keys.
- All tests are planned with synthetic values; no network or live provider is used. No M1 support implementation or test has run.
