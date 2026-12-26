# Spec Delta: personalization

## Purpose

Define CheapApp's fixed six-destination desktop shell, collapsible navigation, complete R5.1 visual themes, custom accents, synchronized header and Settings controls, Russian and English localization, accessible interactions, and profile-isolated visual preferences.

## ADDED Requirements

### Requirement: Fixed six-destination shell and collapsible navigation

CheapApp SHALL keep six fixed destinations: Home, Statement, Accounts, Planning, AI Chat, and Settings. The left navigation MUST be collapsible between expanded and compact states, use one theme-aware fill for the Pocket mark, and expose display currency and theme controls in the header. AI Chat MUST replace the navigation with profile-scoped conversations and a Back control. No global add-action control appears in the shell.

#### Scenario: Fixed destinations and collapsed navigation

- **WHEN** the user collapses and expands the left navigation and opens each destination
- **THEN** the same six destinations remain available in the same order with accessible labels, and no destination or data is replaced by a profile-specific layout

#### Scenario: AI Chat replaces navigation and Back restores it

- **WHEN** the user opens AI Chat and then activates Back
- **THEN** AI Chat shows its conversation list, New chat control, and conversation header in place of the section navigation, and Back restores the previous section navigation state

#### Scenario: Header controls exclude a global add action

- **WHEN** the shell renders on any destination
- **THEN** the header contains display-currency and theme controls, no global add-operation action is present, and the Pocket mark uses a single theme-aware fill

### Requirement: Responsive desktop layout and overflow handling

The desktop shell SHALL preserve the R5.1 hierarchy at responsive breakpoints: generous Home blocks, dense full-workspace tables, and grouped Settings panels. Users MUST remain able to navigate and operate primary controls at the 720x480 minimum without page-wide scrolling; tables and long values MUST wrap or scroll inside bounded regions, and focus MUST NOT jump when breakpoints change.

#### Scenario: Minimum window remains operable without page-wide overflow

- **WHEN** the window is resized to the 720x480 minimum while any destination is open
- **THEN** primary navigation and controls remain reachable, a page-wide horizontal scrollbar does not appear, and tables scroll or adapt inside their own bounded region

#### Scenario: Long values remain readable in bounded regions

- **WHEN** an account name, category label, amount, or comment is longer than its column or panel
- **THEN** the value wraps or exposes its full content through an accessible detail without clipping the numeric meaning or widening the whole page

#### Scenario: Focus survives a breakpoint change

- **WHEN** the window crosses a responsive breakpoint while a keyboard-focused control is active
- **THEN** focus remains on the same logical control or an equivalent accessible control, and no overlay or sidebar state is lost

### Requirement: Complete five-theme set and theme previews

CheapApp SHALL ship Light, Dark, Y2K, Premium, and Cosmos together (Q16). Each theme MUST define the complete semantic token set for surfaces, text, borders, focus, selection, status, charts, and heatmaps; Settings MUST preview all five. Y2K MUST derive from Windows 95 visual cues, Premium MUST use restrained gold on dark surfaces with a coin glyph, and Cosmos MUST use a true black background with sparse stars and minimal glow.

#### Scenario: All five themes ship and preview together

- **WHEN** the user opens theme selection in Settings
- **THEN** Light, Dark, Y2K, Premium, and Cosmos are all available as previews and no theme is hidden behind a later download, network request, or separate release

#### Scenario: Specialty theme directions use their required visual cues

- **WHEN** Y2K, Premium, or Cosmos is active
- **THEN** Y2K uses Windows 95-style flat beveled controls, Premium uses restrained gold accents on dark surfaces with a coin glyph, and Cosmos uses a true black background with sparse stars and no remote texture assets

### Requirement: Standard palettes, custom accents, and reset

Light MUST default to Deep Teal `#007676` and Dark to `#55DAD0`. Users MAY choose provided swatches or enter a six-digit HEX value for Light and Dark; a valid custom accent MUST derive readable shades and pass contrast checks. Invalid input MUST be rejected without changing the active accent. Reset MUST restore the standard accent for the current standard theme. Custom accents MUST NOT alter Y2K, Premium, or Cosmos palettes.

#### Scenario: New standard theme starts with its approved accent

- **WHEN** a profile first uses Light or Dark without a custom accent
- **THEN** Light uses `#007676` and Dark uses `#55DAD0`, and other semantic tokens derive from that default palette

#### Scenario: Custom HEX derives shades and rejects invalid input

- **WHEN** the user enters a valid six-digit HEX value and then an invalid value in the accent field
- **THEN** the valid value updates derived accent, hover, selection, and focus shades with passing contrast, while the invalid value shows an error and changes no active token

#### Scenario: Reset and specialty themes keep independent palettes

- **WHEN** the user resets a custom standard accent and then previews Y2K, Premium, and Cosmos
- **THEN** the standard theme restores its approved default while Y2K, Premium, and Cosmos retain their own independent palettes

### Requirement: Header theme toggle behavior

The header theme control SHALL switch only between standard themes: from Light or Dark it toggles to the other standard theme; from Y2K it switches to Dark; from Premium or Cosmos it switches to Light. The action MUST update the active profile preference, preserve its custom standard accent, and never alter financial data.

#### Scenario: Header toggle switches standard and specialty themes

- **WHEN** the user activates the header theme control from Light, Dark, Y2K, Premium, and Cosmos in turn
- **THEN** Light and Dark toggle to each other, Y2K switches to Dark, Premium and Cosmos switch to Light, and the stored profile theme matches the visible result

#### Scenario: Toggling themes preserves the custom standard accent

- **WHEN** the user sets a custom accent for Light or Dark and toggles from a specialty theme to the standard theme
- **THEN** the standard theme uses its saved custom accent and all financial values remain unchanged

### Requirement: Launch localization, formatting, and fallback

CheapApp SHALL support Russian and English UI from launch, with the active locale stored per profile and authored strings identified semantically rather than by English text. Changing locale MUST update navigation, labels, dialogs, errors, keyboard hints, dates, numbers, currency display, and plural forms without changing user-authored names, comments, categories, or financial facts. Missing translations MUST fall back safely and keep the interface operable.

#### Scenario: Russian or English is available from first launch

- **WHEN** a user installs CheapApp and opens the shell in either supported locale
- **THEN** all authored shell, Settings, error, and keyboard-hint strings render in that locale, and the locale choice can be changed in Settings

#### Scenario: Locale change updates formatting without rewriting user data

- **WHEN** the user switches the UI locale between Russian and English
- **THEN** dates, numbers, currency displays, plurals, labels, errors, and keyboard hints update immediately while user-authored names, comments, categories, and stored financial facts remain unchanged

#### Scenario: Missing translation falls back without breaking the interface

- **WHEN** a localized string key has no translation for the active locale
- **THEN** CheapApp displays a safe fallback string or semantic fallback label, keeps the control operable, and exposes no raw key or private data

### Requirement: Synchronized header and Settings controls

The header and Settings SHALL share the active profile's display-currency, theme, locale, and other preference state. Changing display currency in either place MUST update the other without rewriting base currency, native values, or conversion facts; changing theme or locale in Settings MUST update the shell immediately and persist for that profile only.

#### Scenario: Header and Settings display currency stay synchronized

- **WHEN** the user changes display currency in the header and later opens Settings
- **THEN** Settings shows the same selected display currency, switching back restores the original view, and base currency and stored facts remain unchanged

#### Scenario: Settings theme and locale update only the active profile

- **WHEN** the user changes theme, accent, or locale in Settings and then switches to another profile with different settings
- **THEN** the shell updates immediately before the switch and each profile displays only its own theme, accent, and locale afterward

### Requirement: Compact Settings information architecture

Settings SHALL group profile and password, display currency, categories, backups, import/export, quote refresh, heatmap toggles and tile weighting, AI connection and data permissions, theme/accent/language, and support reminders. Each section MUST be reachable by keyboard and render from real profile state. Clicking a label associated with a switch or checkbox MUST toggle it exactly once, never twice.

#### Scenario: All Settings groups are reachable

- **WHEN** the user opens Settings and navigates with the keyboard or screen reader
- **THEN** every listed group and its primary controls are reachable, rendered from active-profile state rather than prototype sample values, and long sections scroll inside the Settings workspace

#### Scenario: Associated label operates its switch exactly once

- **WHEN** the user clicks the text label associated with a checkbox or toggle in Settings
- **THEN** the control changes state exactly once, emits one preference update, and restores focus consistently

### Requirement: Accessible focus, controls, and motion

Every destination and control SHALL be keyboard operable with a visible focus indicator; icon-only actions MUST have accessible names and tooltips, and state MUST NOT rely on color alone. Layouts MUST support zoom, wrap long values, and honor reduced motion by disabling nonessential transitions, star twinkle, glow, and ornamental effects across all themes. Dialogs and menus MUST trap and restore focus as specified by their owning capability.

#### Scenario: A22 five-theme keyboard navigation keeps content readable

- **WHEN** a keyboard-only user switches through all five themes and navigates Home, Statement, Accounts, Planning, AI Chat, and Settings
- **THEN** focused controls remain visibly indicated, navigation order is stable, statement cells remain operable, and negative values, warnings, and selections remain distinguishable by text, signs, or labels rather than color alone

#### Scenario: Icon-only controls expose accessible names

- **WHEN** a screen-reader user traverses icon-only actions such as collapse, send, share, or heatmap navigation
- **THEN** each action exposes an accessible name and tooltip describing its result, and activation works from the keyboard

#### Scenario: Reduced motion removes nonessential decorative motion

- **WHEN** the operating system requests reduced motion
- **THEN** nonessential transitions, star twinkle, glow, and ornamental animations are disabled in every theme while state changes and focus feedback remain visible

### Requirement: Profile-isolated visual state and transient cleanup

Preferences for theme, custom accents, locale, sidebar state, map visibility, and weighting SHALL be stored per profile and MUST NOT leak across profiles. On logout, profile switch, or close, CheapApp MUST clear transient previews, suggestion and comment-history overlays, and in-flight preference updates; late responses MUST NOT alter the destination profile. Financial data and base currency MUST remain unchanged by personalization actions.

#### Scenario: Profile switch isolates theme, locale, accent, and sidebar state

- **WHEN** two profiles have different themes, custom accents, locales, and sidebar states and the user switches between them
- **THEN** the destination profile displays only its own preferences and layout state with no tokens or locale leaking from the previous profile

#### Scenario: Late preference update is rejected after session change

- **WHEN** a theme, accent, or locale update completes after logout or a switch to another profile
- **THEN** CheapApp rejects the late response and leaves the active profile's preferences and financial data unchanged

#### Scenario: Logout clears transient visual overlays

- **WHEN** a profile closes with an open suggestion list, comment-history overlay, or theme preview
- **THEN** those transient overlays are dismissed and never appear when another profile opens

### Requirement: User-installable declarative themes and locales

CheapApp SHALL support user-installable declarative JSON themes and localization catalogs alongside built-in RU/EN and five themes, discovered automatically with manual reload, inherited through semantic `extends`, and profile-scoped. Invalid resources MUST NOT crash the app; resources MUST NOT execute JavaScript, arbitrary CSS, or remote executable assets; custom resources MUST be preserved across updates; a graphical theme editor is outside MVP.

#### Scenario: Valid JSON theme or locale is discovered and loaded safely

- **WHEN** a user installs a valid declarative JSON theme or locale resource under the user data layout and triggers reload
- **THEN** CheapApp discovers it automatically, applies inheritance through semantic keys, stores the active selection per profile, and preserves the custom file across updates

#### Scenario: Invalid or unsafe resource is isolated

- **WHEN** a user resource has an invalid schema or size, contains executable or remote content, or introduces an inheritance cycle
- **THEN** CheapApp rejects or safely falls back from that resource without crashing, keeps the active profile data usable, and preserves the user's file
