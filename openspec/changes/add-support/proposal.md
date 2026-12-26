# Proposal: add-support

## Why

Voluntary support belongs to M1 from launch (Q19), but it must never become a paid gate, payment processor, or source of unsolicited prompts. Phase 5 makes the placement contract concrete: a non-blocking Home row shared with the square statistics control, a conditional Planning banner tied to increasing positive actual delta, independent service selection, unresolved recipient URLs, and a user-initiated disable confirmation that removes every placement. Without this change, Dashboard would keep a vague future-support placeholder and service destination policy would be ambiguous.

## What Changes

- Define optional voluntary support, no subscriptions, paid gates, automatic payments, unsolicited modals, notifications, or external financial-data transmission.
- Define the Home support region and its layout coordination with Dashboard's square share control, including support-hidden behavior and different banner heights.
- Define Planning placement eligibility: complete positive current actual delta, strictly greater than the complete immediately previous month's actual delta, complete comparison, and enabled reminders; otherwise no support placement and the normal summary remains.
- Define Planning banner geometry with heart and heading on the left and vertically stacked Boosty, DonationAlerts, and Ko-fi actions on the right.
- Define independent service visibility and reviewed-destination state without inventing URLs (OQ-015); external opening only on explicit activation with no financial data.
- Define Settings disable confirmation, per-profile preference isolation, accessibility, localization, theme integration, and pure-local rendering.
- Do not implement support banners, payment links, preference storage, or tests during this Phase 5 documentation change.

## Capabilities

### New Capabilities

- `support`: Optional support placements, Home/share geometry coordination, Planning eligibility and layout, service/destination separation, per-profile disable confirmation, accessibility, and privacy.

## Non-Goals

- No in-app payment processing, contribution records, subscriptions, paid tiers, or entitlement checks.
- No invented Boosty, DonationAlerts, Ko-fi, or other recipient URLs and no automatic activation of a destination.
- No unsolicited modal, notification, external launch, remote image, script, or tracking pixel.
- No support implementation during this documentation-only phase.

## Dependencies

- Owner decision Q19; acceptance example A19; master specification section 7.16; Phase 5 R5.1 support and share rules.
- `add-budget-summary` for complete actual deltas and comparison completeness; `add-planning` for month closure and the lower summary/allocation area.
- `add-dashboard` for Home composition and the adjacent square share control.
- `add-personalization` for Settings toggle semantics, themes, localization, reduced motion, and accessibility.
- `add-profiles` and `add-profile-storage` for per-profile preference isolation.
- Open item OQ-015 (donation destinations/providers) remains unresolved; services are selected independently from approved URLs.

## Impact

Future M1e work adds support preference, placements, service configuration, and external activation after destination review. Home and Planning layouts remain non-blocking when support is disabled and retain normal functionality. This documentation change updates OpenSpec, project documents, traceability, and memory only; no support UI, URLs, payments, or tests are implemented now.
