# Tasks: add-personalization

All tasks are planned M1a foundation or M1e completion work and remain unchecked. No Personalization shell, theme tokens, localization catalogs, or M1 tests exist during this Phase 5 documentation pass.

## 1. Fixed shell and responsive layout

- [ ] 1.1 Implement the fixed six-destination shell, collapsible expanded/compact navigation, header display-currency and theme controls, single-fill Pocket mark from the local `public/CheapApp-Pocket.svg` asset, and no global add action; verify fixed order and accessible collapse/expand controls.
- [ ] 1.2 Implement AI Chat's navigation replacement with conversation list, New chat, Back, and header title using the AI Chat frame contract; verify Back restores the invoking destination and focus.
- [ ] 1.3 Implement R5.1 desktop hierarchy and responsive breakpoints down to 720x480 with bounded table scrolling, wrapped long values, and stable focus; verify no page-wide horizontal overflow at minimum, standard, wide, zoomed, and long-content cases.
- [ ] 1.4 Verify Home generosity, dense Statement workspace, and grouped Settings do not introduce layout customization or prototype data dependencies.

## 2. Themes, tokens, and accents

- [ ] 2.1 Define complete semantic token sets for Light, Dark, Y2K, Premium, and Cosmos and render all five previews in Settings; verify required token completeness and Q16 simultaneous availability.
- [ ] 2.2 Implement Light `#007676` and Dark `#55DAD0` default accents, swatches, six-digit HEX input, derived shades, contrast validation, and reset; verify invalid input changes no token and reset restores the standard accent.
- [ ] 2.3 Implement theme directions: Y2K Windows 95 cues, Premium restrained gold on dark with coin glyph, and Cosmos true black with sparse stars; verify specialty palettes ignore custom standard accents and use local assets only.
- [ ] 2.4 Implement header theme toggle mapping (Light/Dark toggle; Y2K to Dark; Premium/Cosmos to Light) and persistence per profile; verify custom standard accent preservation and no financial-data change.

## 3. Localization and Settings

- [ ] 3.1 Add Russian and English launch catalogs using semantic keys with locale-aware dates, numbers, currencies, errors, keyboard hints, and plurals; verify launch availability, immediate switching, and preservation of user-authored text.
- [ ] 3.2 Implement safe missing-key fallback and verify no raw key or private data is shown while controls remain operable.
- [ ] 3.3 Synchronize header and Settings display currency, theme, locale, and other preferences through the active profile state; verify round-trip without rewriting base/native facts or affecting another profile.
- [ ] 3.4 Implement the grouped Settings information architecture (profile/password, currency, categories, backups, import/export, quote refresh, map toggles/weighting, AI, theme/accent/language, support) from real profile state; verify keyboard reachability and single-toggle associated labels.

## 4. Accessibility, motion, and isolation

- [ ] 4.1 Apply visible focus, keyboard navigation, icon-only accessible names/tooltips, non-color cues, zoom support, and logical focus across all six destinations; verify A22 across all five themes.
- [ ] 4.2 Honor reduced motion by disabling nonessential transitions, star twinkle, glow, and ornament animation in every theme; verify state/focus feedback remains visible.
- [ ] 4.3 Isolate theme, custom accents, locale, sidebar, map, and weighting preferences per profile and reject late preference writes after switch/logout; verify no transient overlay or token leak.
- [ ] 4.4 Clear transient previews and overlay state on session end; verify another profile opens without previous visual or localization state.

## 5. Verification and review

- [ ] 5.1 Add synthetic token/contrast, custom accent, header-toggle, localization/plural, Settings-label, responsive, keyboard, reduced-motion, and profile-isolation tests; verify all planned scenarios without live network calls.
- [ ] 5.2 Perform manual visual review of all five themes and six destinations at minimum, standard, wide, zoomed, Russian, and English states; record gaps honestly.
- [ ] 5.3 Update traceability, roadmap, memory, and project documents with actual evidence only; do not claim planned tests ran.
- [ ] 5.4 Run strict OpenSpec validation after implementation documentation updates and stop for human review before any Git action, staging, commit, push, or archive.
