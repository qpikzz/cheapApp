# Proposal: add-personalization

## Why

CheapApp needs a fixed, predictable desktop shell across profiles while still offering distinct visual identities and complete Russian and English interfaces. The Phase 5 R5.1 reference makes the six-destination layout, collapsible navigation, header controls, five themes, custom accents, Settings coverage, and accessibility expectations concrete. Without this change, theme and shell requirements would remain scattered across Dashboard, Profiles, and design notes.

## What Changes

- Define the fixed six-destination shell with collapsible left navigation, Pocket mark usage, header display-currency and theme controls, and no global add action.
- Define AI Chat's conversation-sidebar replacement and Back behavior as a shell exception owned together with `add-ai-assistant`.
- Define R5.1 layout hierarchy, responsive breakpoints, bounded overflow, long-value behavior, and usability down to the 720x480 minimum.
- Define all five shipped themes: Light and Dark with Deep Teal accents, Y2K based on Windows 95 cues, Premium with restrained gold and a coin glyph, and Cosmos with true black and sparse stars.
- Define swatch and custom HEX accents for Light and Dark, derived shades, contrast checks, reset, and independence from specialty palettes.
- Define header toggle mapping, synchronized header/Settings preferences, Settings information architecture, single-toggle labels, localization, formatting, fallback, accessibility, reduced motion, and profile-isolated visual state.
- Do not implement UI, theme tokens, translations, or tests during this Phase 5 documentation change.

## Capabilities

### New Capabilities

- `personalization`: Fixed shell/navigation, responsive layout, five complete themes, custom accents, header/Settings controls, localization, accessibility, and profile-scoped visual preferences.

## Non-Goals

- No layout customization, drag-and-drop destinations, or theme editor in MVP.
- No additional launch locales beyond Russian and English; the owner-selected baseline resolves the launch-locale question for those two locales only.
- No remote fonts, images, scripts, or theme downloads.
- No prototype code, sample data, or copied HTML/CSS/JS assets.

## Dependencies

- Owner decisions Q15 and Q16; acceptance example A22; Phase 5 R5.1 reference and approved Pocket mark, imported as the local B0 favicon at `public/CheapApp-Pocket.svg` with explicit owner authorization on 2026-12-26.
- `add-profiles` and `add-profile-storage` for profile sessions, preference encryption, and isolated profiles.
- `add-dashboard` for Home block composition and the share-control/support-row geometry contract.
- `add-ai-assistant` for AI Chat's conversation sidebar exception.
- `add-support` for the Home and Planning support placements styled by theme tokens.
- `add-currencies` for display-currency meaning and round-trip invariants.
- Open item OQ-004 (profile calendar/time-zone) remains for period boundaries; OQ-003 is resolved for Russian and English at launch.

## Impact

Future M1a foundation work establishes shell structure and semantic tokens; M1e completes all five themes and release-level accessibility checks. This documentation change updates OpenSpec, project design guidance, traceability, and memory only. Planned tests use synthetic profiles and automated contrast, keyboard, and locale checks; no M1 tests are executed now.
