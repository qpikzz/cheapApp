# Tasks: add-support

All tasks are planned M1e work and remain unchecked. No support placement, preference, destination link, payment flow, or M1 test exists during this Phase 5 documentation pass.

## 1. Optional placement and reminder preference

- [ ] 1.1 Implement optional support capability with no paid gates, subscriptions, automatic payments, unsolicited modals/notifications, or core-feature dependency; verify all features work with support hidden.
- [ ] 1.2 Implement per-profile reminder preference and user-initiated disable confirmation in Settings; verify cancel writes nothing, confirm hides all placements immediately, re-enable has no modal, and profiles stay isolated.
- [ ] 1.3 Verify label/switch single-toggle semantics with Personalization and persisted preference cleanup on logout/switch.

## 2. Home placement and share-row geometry

- [ ] 2.1 Implement Home support region with horizontal service actions, non-blocking thematic styling, and no empty placeholder when support is hidden or ineligible; verify core layout order remains unchanged.
- [ ] 2.2 Coordinate Home support height with Dashboard's square share control; verify share width and height equal the rendered support banner at two banner heights, the whole square opens preview once, and a nested action is absent.
- [ ] 2.3 Verify hiding support leaves the share control available and removes any empty support cell; test theme, zoom, RU/EN wrapping, and resize remeasurement without feedback loops.

## 3. Planning eligibility and layout

- [ ] 3.1 Consume owner-supplied current/previous complete actual deltas and month identity; implement eligibility (`current > 0`, `current > previous`, complete comparison, reminders enabled) without recalculating deltas.
- [ ] 3.2 Verify A19: current delta 500 after complete 200 is eligible, then disables and removes the Planning banner and all other placements after confirmation; summary remains useful.
- [ ] 3.3 Verify zero/negative/equal delta, missing/incomplete previous month, first tracked month, and disabled reminders suppress support without fabricated comparison data.
- [ ] 3.4 Implement Planning banner adjacent to lower summary/allocation with heart/heading left and vertically stacked Boosty/DonationAlerts/Ko-fi actions right; verify totals and pies are not displaced and long RU/EN text wraps without page overflow.

## 4. Services, privacy, accessibility, and localization

- [ ] 4.1 Separate service visibility from reviewed HTTPS destination state; verify Boosty, DonationAlerts, and Ko-fi can be hidden/shown independently and unresolved services never expose invented links.
- [ ] 4.2 Implement explicit external activation for reviewed destinations with plain URLs and no financial/profile/tracking parameters; verify no in-app payment, callback, or contribution record and report opener failure locally.
- [ ] 4.3 Verify rendering/eligibility/service selection makes no network request and embeds no remote image/script/pixel.
- [ ] 4.4 Apply theme tokens, Russian/English semantic localized copy, accessible names/roles, keyboard focus, non-color unavailable state, and reduced-motion behavior; verify services remain recognizable and themed locally.

## 5. Verification and review

- [ ] 5.1 Add synthetic eligibility, suppression, A19, Home/share geometry, support-hidden, service-visibility, destination-opening, no-network, keyboard, localization, theme, and profile-isolation tests using no real payment endpoints.
- [ ] 5.2 Perform visual checks of Home horizontal support, Planning two-column banner, long localized text, support hidden, and changing banner heights; record gaps honestly.
- [ ] 5.3 Update traceability, architecture, security, design-system, product, roadmap, memory, and known-issues with actual evidence only; keep OQ-015 destination URLs open.
- [ ] 5.4 Run strict OpenSpec validation after implementation documentation updates and stop for human review before any Git action, staging, commit, push, or archive.
