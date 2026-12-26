# Design: add-personalization

## Context

Personalization owns the fixed shell and visual/localization preferences after Phase 5. R5.1 supersedes the earlier visual direction while preserving the six destinations, the fixed MVP layout, five themes, profile isolation, security, and non-UI contracts. This is a proposed design; no M1 shell, theme engine, translation catalog, or test exists.

## Goals and Non-Goals

**Goals:**

- Define the collapsible six-destination shell, header controls, R5.1 hierarchy, and responsive overflow behavior.
- Make Light, Dark, Y2K, Premium, and Cosmos complete token systems rather than partial skins.
- Define custom standard accents, header toggle behavior, Settings structure, localization, accessibility, and profile-isolated preference cleanup.

**Non-Goals:**

- No layout customization, theme editor, additional launch locales, remote assets, or prototype data dependency.
- No financial calculations, currency conversion, or profile-encryption changes; owning capabilities supply values and persistence.
- No application implementation or copied prototype code, CSS, HTML, sample data, or in-app mark at this stage; the only imported mark is the approved B0 favicon asset.

## Decisions

- **Shell and navigation**: A fixed left sidebar lists Home, Statement, Accounts, Planning, AI Chat, and Settings. It has expanded and compact states (approximately 224px and 74px) with accessible collapse/expand controls. The header holds display-currency and theme controls and never contains a global add-action. AI Chat substitutes a profile-scoped conversation list, New chat action, and Back control for the section sidebar; that exception belongs to AI Chat behavior while Personalization supplies the shell frame.
- **Pocket mark**: After explicit owner authorization, the approved `CheapApp-Pocket.svg` is imported as the local B0 favicon asset at `public/CheapApp-Pocket.svg`. For future in-app rendering it remains a required local asset rendered with one theme-aware fill (`--color-accent` or dedicated mark token), never multiple hard-coded fills or remote URLs.
- **Layout hierarchy**: Home uses generous spacing and one primary composition; Statement is dense and full-workspace; Accounts, Planning, AI Chat, and Settings use R5.1's grouping and scroll regions. Desktop R5.1 styles are the visual reference, not a pixel-copy mandate. The prototype's 920px fixed minimum is narrower than CheapApp's 720x480 window minimum; this is an engineering adaptation, not an owner-conflict, so the production layout must support 720px without page-wide scrolling and keep tables dense via internal horizontal or responsive scrolling.
- **Engineering-default breakpoints**: Define stage tokens at `>= 1280px` (wide), `1110-1279px` (standard), `920-1109px` (compact), and `720-919px` (minimum). The sidebar may default to compact below 920px while retaining a manual toggle within the profile's stored preference. These breakpoints are reversible defaults and will be checked against the real six-screen UI.
- **Semantic token architecture**: Components use semantic CSS custom properties only. Each theme supplies `--color-bg`, surfaces, borders, text, accent, focus, selection, status backgrounds, chart series, heatmap states, overlay, shape, and ornament tokens from `design-system.md`. Theme-specific typography and ornament cannot lower minimum sizes, tabular numeral readability, contrast targets, or reduced-motion behavior.
- **Standard accents and custom HEX**: Light defaults to `#007676` and Dark to `#55DAD0`. Custom accent input accepts a six-digit HEX value, derives hover/active/selection/focus/soft backgrounds, and rejects values that cannot support the required text or control contrast. Swatches provide known-good starting points; Reset restores the standard accent for the active standard theme. Custom accent state applies only to Light and Dark. Specialty palettes keep independent accents.
- **Theme directions**: Light is a clean neutral daylight workspace with Deep Teal accent. Dark is a low-glare slate workspace with bright teal accent. Y2K draws from Windows 95: classic gray beveled controls, navy title/selection, square geometry, pixel-like typographic cues, no glossy early-2000s cyan rework. Premium uses dark surfaces, restrained gold lines and accents, serif headings, and one coin glyph; the English label is "Premium" with a localized Russian semantic label. Cosmos uses true `#000000`, sparse stars, cool starlight accents, minimal glow, and no remote textures.
- **Header theme toggle**: Light and Dark toggle each other. Y2K switches to Dark; Premium and Cosmos switch to Light. The action previews and persists the destination standard theme while retaining that theme's saved custom accent when present. The toggle never changes financial facts or locale.
- **Localization**: Russian and English are available from launch and stored per profile. Authored UI strings use semantic keys with English glosses in repository specifications; runtime catalogs may contain the localized text. Formatting uses locale-aware dates, numbers, currency presentation, and plural rules without altering calendar semantics or stored facts. Missing keys use a safe fallback catalog or neutral semantic fallback and never expose raw keys. User-authored names, categories, comments, account labels, and service names are not translated.
- **Settings information architecture**: Settings groups (1) profile/password, (2) display currency, (3) categories, (4) backups, (5) import/export, (6) quote refresh, (7) equity/crypto map visibility and weighting, (8) AI connection and data permissions, (9) theme/accent/language, and (10) support reminders. Sections use real profile state, accessible headings, internal scrolling where needed, and the compact R5.1 arrangement at wide widths. Prototype placeholder rows and counts are not data. Associated labels toggle their own switch once; labels do not wrap both an inner control and a duplicate click handler.
- **Shared preferences**: Header and Settings read and write the same active-profile preference source. Display-currency changes reuse Currencies' reversible semantics, so the two controls always agree and base/native facts remain untouched. Theme, accent, locale, sidebar state, map visibility, weighting, and future support preference are per-profile settings.
- **Accessibility**: Logical tab order, visible focus, keyboard actions for all controls, 24x24 CSS px minimum targets (with larger primary targets), icon-only accessible names and tooltips, non-color status cues, zoom-safe layout, accessible dialog focus, and reduced-motion suppression are acceptance criteria. Theme checks cover all six destinations, not only Settings. A22 requires readable negative values and warnings while switching themes and navigating Statement by keyboard.
- **State and cleanup**: The profile/session boundary clears transient UI overlays, pending theme previews, and suggestion/history overlays on switch/logout/close. Preference writes are bound to a session generation; late completions are discarded. Financial data, files, and base currency are never modified by preference changes.

## Ownership Boundaries

| Capability | Owns | Does not own |
|---|---|---|
| `personalization` | Shell regions, navigation states, header preference controls, semantic tokens/themes, locale and formatting catalog framework, Settings chrome, accessibility conventions, profile-scoped visual preferences | Financial calculations, profile encryption, AI provider policy, support eligibility, Share content |
| `dashboard` | Home block composition, share preview content and clearing, support/share row content contract | Theme values, support destinations, PNG encoding |
| `ai-assistant` | Conversation list content, New chat semantics, model/permission state, chat messages | Shell frame styling, credential encryption format, generic locale engine |
| `support` | Support eligibility, service configuration, reminder preference meaning, placement content | Theme tokens, Settings grouping structure, share preview logic |
| `currencies` | Display-currency calculation semantics and round-trip invariants | Header layout or theme preferences |
| `profiles` / `profile-storage` | Session lifecycle, encrypted settings persistence, profile-switch generation | Preference UI behavior or visual token decisions |

## Data Flow

```text
Active profile encrypted settings
  -> preference store (theme, custom accents, locale, sidebar state, map settings)
  -> Personalization resolver
     -> semantic token set + typography/ornament (theme)
     -> locale + formatting catalog
     -> shell layout state (expanded/compact, current destination)
  -> Header controls / Sidebar / Settings controls
  -> owning capabilities render their content with semantic roles only

Profile switch / logout / close
  -> cancel preference writes and previews
  -> clear transient overlays and previous theme/locale view
  -> load destination profile preferences
```

Preferences invalidate rendering, not financial projections. Supporting capability content invalidation stays with its owner.

## Error Paths and Edge Cases

- Invalid custom HEX: show field-level explanation, preserve the last valid accent, and keep the input available for correction.
- Low-contrast custom accent: warn with the failing contrast role and retain the last valid token set until corrected, or reject the candidate per spec; no unreadable active theme results.
- Missing locale key: render safe fallback text, log only a non-sensitive key identifier locally, and keep controls operable.
- Long localized text or large zoom: wrap or use bounded internal scrolling; no page-wide overflow and no hidden action.
- Profile switch during preference save: reject the late completion and do not apply it to the destination profile.
- AI Chat opened from a narrow window: Back remains visible, conversation list collapses within the AI Chat pane, and focus returns to the invoking destination after Back.
- Support hidden on Home: the Home row reflows without an empty placeholder; Dashboard's share control remains available.
- Prototype-only content: fixed dates/rates, sample profiles, canned toggles, and placeholder counts are never persisted as production defaults.

## Open Decisions and Review Items

- **OQ-003 UI locales**: Resolved for Russian and English at launch by the Phase 5 owner direction; additional locales remain post-MVP/future.
- **OQ-004 profile calendar and time-zone**: Formatting locale does not define close boundaries; planning/profile owners retain this open item.
- **Pocket mark import**: The owner authorized importing the approved `CheapApp-Pocket.svg` as the B0 favicon on 2026-12-26 at `public/CheapApp-Pocket.svg`; runtime rendering uses the local asset and never imports from an external path or remote URL.
- **Breakpoint and contrast defaults**: The stage tokens, compact sidebar threshold, and custom accent derivation are engineering defaults requiring implementation verification and contrast checks.
- **XLSX/PNG local rendering**: Personalization supplies theme tokens but does not own export composition; exports use their fixed own surfaces and allowlists.

## Alternatives Considered

- Keep the earlier glossy early-2000s Y2K direction: rejected by R5.1's Windows 95 direction.
- Allow specialty themes to use custom accents: rejected; custom accents apply only to Light and Dark to preserve approved palettes.
- Store theme, locale, or custom accents globally: rejected; preferences must be profile-scoped and encrypted with the profile.
- Use remote font/icon CDN assets: rejected; offline and privacy boundaries require local/system assets.
- Add a layout builder or theme editor: rejected as post-MVP; fixed layout and curated themes remain MVP scope.

## Testing Strategy (Planned)

- Token unit tests: all themes define required semantic tokens; Light/Dark defaults match `#007676` and `#55DAD0`; custom HEX derivation, invalid input, reset, and specialty independence.
- Contrast checks: automate text, control-boundary, focus, selection, status, and chart contrast against final tokens; retain manual review for ornamental states.
- Keyboard/accessibility checks: tab order, focus visibility, icon labels/tooltips, label-click single-toggle, zoom, reduced motion, and A22 across all five themes.
- Layout checks: 720x480, standard, wide, long strings, large amounts, Russian/English expansion, and no page-wide overflow.
- State tests: locale/plural/format switches preserve user data; profile switch isolates preferences and rejects late saves; transient overlays clear.
- Visual screenshot comparisons use synthetic data and remain outside tracked fixtures; planned tests are not executed in Phase 5.
