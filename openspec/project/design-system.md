# CheapApp design system

This document defines the planned R5.1 desktop layout, interaction patterns, accessible semantic tokens, complete theme system, charts and maps, support/share placements, localization, and state behavior. It is a design specification for M1; **no feature UI is implemented at B0**. B0 intentionally renders only a blank neutral `main[data-testid="cheapapp-blank-root"]` element. The R5.1 desktop reference is a visual direction, not a pixel-copy mandate and not a source of sample data. Engineering defaults proposed here are reversible; owner decisions Q15 (fixed MVP layout, visual styling through themes) and Q16 (ship all five themes together) are binding.

## 1. Shell, screens, and responsive layout

### 1.1 Fixed shell frame

- **Fixed MVP navigation** across profiles (Q15): the six destinations are Home, Statement, Accounts, Planning, AI Chat, and Settings, in fixed order. Profiles change visual tokens and personal preferences, not information architecture.
- **Left sidebar**: collapsible between expanded (approximately 224px) and compact (approximately 74px) states with an accessible collapse/expand control. Compact state retains recognizable icons, accessible names, and tooltips. Stored sidebar state is profile-scoped.
- **Pocket mark**: after explicit owner authorization, the approved `CheapApp-Pocket.svg` is imported as a local B0 favicon asset at `public/CheapApp-Pocket.svg` and linked from `index.html`; it uses its approved single `#007676` fill, has no remote URL, and is not rendered in the B0 client area. For future in-app rendering, it remains a required local asset rendered with one theme-aware fill (`--color-accent` or a dedicated mark token), never multiple fixed colors or remote URLs.
- **Header**: contains display-currency and theme controls only where specified by owners; it contains **no global add-operation control**. Display currency in the header and Settings is the same profile-scoped preference.
- **AI Chat exception**: AI Chat replaces the section navigation with its profile-scoped conversation list, a New chat action, and a Back control. Back restores the prior navigation state.
- **Workspace**: the active destination renders inside a bounded main region. Continuous scrolling belongs to that workspace, not to the whole window or fixed navigation. No remote fonts, icons, textures, or decorative assets are used.
- **Window**: the shell keeps the existing 1100x720 default and **720x480 minimum** from B0. Layouts must remain operable at 720x480 and when resized or zoomed; the reference prototype's 920px minimum is not adopted.

### 1.2 Responsive stages

These breakpoints are proposed engineering defaults to verify against all six screens. They do not override the 720x480 minimum.

| Stage | Viewport width | Layout behavior |
|---|---|---|
| Wide | At least 1280px | Full Home hierarchy and two-column groupings; generous dashboard spacing; expanded sidebar by default |
| Standard | 1110-1279px | Same hierarchy with tighter gutters; expanded sidebar when stored preference permits |
| Compact | 920-1109px | Reduced gaps and chart labels, wrapped panels; sidebar may default compact while preserving manual preference |
| Minimum | 720-919px | Sidebar defaults compact unless the profile explicitly stores expanded state; primary actions, header controls, filters, and table editing remain reachable; dense tables and dual-pane regions scroll internally |

At every stage, neither the shell nor a destination may gain a page-wide horizontal scrollbar. Long account names, category labels, amounts, comments, and Russian/English interface text must wrap or expose full content through an accessible detail while keeping numeric meaning intact. Focus stays on the same logical control across breakpoint changes; a state or overlay is not lost merely because the sidebar or columns reflow. Zoom is supported through the same bounded-region behavior.

### 1.3 Screen hierarchy

| Destination | Required visual hierarchy |
|---|---|
| Home | One generous primary composition led by total capital with period control and compact trend/plot detail; income, expenses, actual delta, and coverage presented without budget progress bars; single-row attention cards distinguishing projected risk from observed overrun; market strip; separate MOEX equity and crypto map areas; optional Support/Share row. Supporting calculations and market facts come from their owning capabilities; Home does not recompute them. |
| Statement | Dense full-workspace table. A sticky toolbar carries period/date selection, search including comments, filters, sorting, add/duplicate, and undo. A bounded sheet provides fixed header row, editable cells, row validation/state, and spare blank rows that never persist as transactions. |
| Accounts | Header summary with total value, period selector, absolute/percentage period change; allocation pie and switchable total/account time series; account list/cards with type icon, native currency, share, latest observation or holdings valuation, and observation editor. Charts remain below or beside the account list according to stage without clipping the editor. |
| Planning | Month/year navigation including future months; plan-source actions; plan-versus-actual tables with expandable child categories; grouped totals and drillable charts; half-width allocation editor paired with an adjacent Support region only when eligible. No support eligibility means no invented banner or placeholder. |
| AI Chat | Conversation list/New chat replaces section navigation with Back; conversation history, permission/setup indicators, and proposal preview cards showing exact before/after changes with Apply and Cancel. Applying requires explicit confirmation; the visual preview never implies a change that is later revalidated or rejected silently. |
| Settings | Grouped sections sized for internal scrolling: profile/password; display currency; categories; backups; import/export; market refresh; heatmap/map choices and weighting; AI connection/data permissions; theme/accent/language; support reminders. Sections render real active-profile state; prototype rows, dates, counts, and values are never production defaults. |

### 1.4 Density and grouping

- Home uses the most generous spacing and a single clear primary metric; secondary market/map sections still preserve scanable labels and source/freshness.
- Statement is the densest screen: compact row heights and sticky tools, with validation and focus still obvious.
- Accounts, Planning, AI Chat, and Settings use groups/cards with internal scroll regions rather than compressing text into the viewport.
- Search, filter, selection, and empty/loading states never change the layout width enough to shift primary actions out of reach.

## 2. Typography, spacing, shape, and motion tokens

Structural tokens are shared; each theme may supply typeface and expressive tokens without lowering minimum sizes, tabular numeral legibility, contrast, or reduced-motion safety.

| Token group | Proposed default |
|---|---|
| UI font stack | `system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`; only local/system fonts |
| Numeric emphasis | UI stack with `font-variant-numeric: tabular-nums lining-nums` for monetary columns, tables, summaries, and chart labels |
| Type scale | 12px caption/meta; 13px dense table content; 14px body/controls; 16px section heading; 19-23px screen title; Home key metric fluid from 34px to 54px without clipping at 720x480 |
| Line height | 1.3-1.35 for dense rows and metrics; 1.45-1.5 for body and wrapped labels |
| Spacing scale | 4px base: 4, 8, 12, 16, 24, 32, 48px; panels use stage-responsive gaps rather than fixed page widths |
| Hit targets | At least 24x24 CSS px for small controls; 32-36px standard controls; larger checklist/switch labels remain clickable with a single toggle |
| Shape tokens | Light, Dark, and Cosmos use softly rounded controls/panels per their theme; Y2K uses square 0px geometry and bevels; Premium uses restrained small radii and fine ruled ornament |
| Focus ring | 2px solid `--color-focus` with offset/halo distinct from background and selection. Y2K pairs a navy focus edge with a light inner edge so focus remains visible over navy selection. Focus is never removed without a replacement indicator |
| Motion | 120-200ms for ordinary state changes. `prefers-reduced-motion` disables nonessential transitions, star twinkle, glow, shimmer, and ornamental animation while leaving focus/state feedback visible |

Theme-specific decoration must not sit behind dense numerals, reduce contrast, obscure focus, or push primary controls outside the 720x480 workspace. In particular, Y2K bevels and Premium rules are 1-2px accents; Cosmos stars are sparse, low-contrast decoration excluded from dense numeric areas and disabled under reduced motion.

## 3. Keyboard and interaction patterns

- **Global navigation**: all six destinations, sidebar collapse/expand, header controls, toolbar actions, tabs, filters, dialogs, menus, tables, charts, maps, support controls, and settings switches are keyboard reachable and operable with logical tab order and visible focus.
- **Icon-only actions**: every icon-only control, including collapse, Back, share, heatmap navigation, and compact sidebar destinations, has an accessible name and tooltip. Tooltips do not contain the only route to required status.
- **Statement entry**:
  - Immediate Income/Expense choices work from a blank focused type cell; typing characters does not require opening the menu first.
  - Category, subcategory, and comment suggestions begin at two trimmed characters, respect composition, and present deduplicated bounded results. A one-character state, Escape, or blur closes the suggestion overlay.
  - Up/Down moves through visible suggestions; Enter accepts the highlighted suggestion; Tab accepts **only** a visibly highlighted suggestion into the current cell and never autofills other cells. Backspace crossing the two-character threshold closes suggestions without discarding typed text.
  - `Tab` advances to the next empty editable cell; reverse tab moves backward. Enter validates and commits the row, then starts a new row. Validation failure keeps focus and input instead of discarding it.
  - Partial drafts never enter totals. Comment history is limited to the active profile's saved comments and is local/rebuildable without a network service.
  - Edits, deletion, duplicate, and undo remain correct under active search/filter/sort.
- **Tables and grids**: expose row/column semantics, headers, selected state, editable state, and actions without hover. Spare blank rows are visually quiet but editable and never saved unless completed.
- **Menus, dialogs, and previews**: moving focus into a dialog/menu is predictable; Escape cancels without mutation; focus returns to the invoking control. Destructive, closed-month, and AI-apply confirmations are explicit, one confirmation per affected operation, and cancellation writes nothing.
- **Charts, maps, and attention cards**: every value, period, source, freshness, trend, and warning can be reached without hover or color discrimination. Hover/focus tooltips are edge-aware or reposition so they are not clipped by the workspace; a keyboard-focusable table/list alternative is always present.
- **Map controls**: visibility toggles and turnover/position-value weighting choices are independent controls with visible selected state and no forced recomputation upon toggling a hidden map. Filtering the expanded sector map keeps controls reachable.
- **AI Chat**: conversation list, New chat, Back, message history, permission indicators, proposal Apply/Cancel, and confirmation are keyboard operable. A denied/missing permission is explained before any data is transmitted; no silent network request occurs.
- **Share and Support**: the entire Share square is one button with a clear accessible name; it has no nested action. The preview controls, metric checkboxes, export button, and cancel/close path are keyboard operable. Support service actions remain separate, labeled controls.

## 4. Table and interactive states

| State | Visual and behavioral contract |
|---|---|
| Normal | Readable tabular numerals, aligned amount columns with currency context, sticky header, row separation that does not rely on color alone; no zebra/ornament behind dense numerals |
| Focus/editing | Cell editor clearly focused; unsaved marker; focus ring visible in all themes; `Enter`/`Tab` behavior remains as defined above |
| Selection/multi-cell range | Selection token plus visible outline/state; Ctrl/Shift selection remains distinguishable from keyboard focus and from hover |
| Validation error | Row/cell message with icon/text, not color alone; input preserved; focus remains usable |
| Closed-month warning | Explain affected source/destination month(s) before commit; cancellation changes nothing; confirmation applies only approved changes |
| Category/subcategory suggestion | Bounded overlay anchored to the current cell; highlighted option visible; keyboard and pointer paths equivalent; closing does not discard typed content |
| Over-allocation | Inline warning when child allocations exceed the parent limit or override sum; parent remains the limit and values are not silently rewritten |
| Archived category reference | Historical rows keep the archived label resolved by stable ID and show an archived indicator where referenced; archived items do not appear for new selections |
| Active search/filter/sort | Active chips/controls are visible and removable; totals and rows reflect the active scope; edits and undo remain within that scope |
| Loading | Layout-stable skeleton/status text; controls expose busy state; never fabricate values or totals |
| Empty | Plain, useful explanation and next action (no rows, accounts, plans, conversations, or share content); no zero-filled fake data |
| Offline/pending conversion | Pending/incomplete markers; known partial values are visibly separated from complete totals; no synthetic zero or silent partial total |
| Stale/unsupported price | Visible label/icon and freshness; affected valuation marked incomplete where required; other features remain usable |
| Unavailable/zero denominator | Show an explicit unavailable/not-applicable label (for example, insufficient chart data or no expenses) instead of infinity, misleading percentage, or invented zero |
| Duplicate/import preview | Highlight possible duplicates and row errors; cancellation leaves state unchanged; no partial write |
| Undo | Availability is announced; bounded undo limits stay explicit and never imply unlimited history |
| Overflow/long content | Wrap or open accessible full detail; numeric meaning never clipped; workspace never widens the whole page |
| Share preview with gaps | Open panels clearly label dates, currency, metric meaning, optional selections, and missing inputs; no empty metric appears as zero; export is disabled when no content exists |

## 5. Semantic color architecture and contrast

- Use semantic CSS custom properties only; components never reference raw color names or hard-coded theme hex values. Themes override the semantic token set.
- **Text and symbol targets**: body/label text at least 4.5:1 against its background; large text at least 3:1. Essential control boundaries, focus indicators, selection edges, and chart series target at least 3:1 against adjacent surfaces/backgrounds where feasible. Values in section 8 are proposed defaults checked for these roles; final implementation verifies every actual foreground/background pairing, including hover, disabled, status-on-tint, focus-on-selection, and chart adjacency.
- **Non-color cues**: positive/negative values include sign and/or label; validation and warning states include icon/text; heatmaps include signed labels and an accessible table; selections have focus/state cues. Color is never the sole carrier of meaning.
- **Money readability**: tabular numerals, explicit currency context, aligned decimals, and readable signs/warnings in every theme, including Y2K gray, Premium dark, and Cosmos black.
- **Selection and focus**: selection tokens must maintain readable text, and focus must remain distinct from selection. Y2K uses a light inner focus edge over navy selection; light/dark themes use a contrasting offset ring/halo.
- **Required semantic token set per theme**:

`--color-bg`, `--color-surface`, `--color-surface-raised`, `--color-surface-sunken`, `--color-border`, `--color-border-strong`, `--color-text`, `--color-text-muted`, `--color-text-inverse`, `--color-accent`, `--color-accent-text`, `--color-focus`, `--color-selection`, `--color-positive`, `--color-positive-bg`, `--color-negative`, `--color-negative-bg`, `--color-warning`, `--color-warning-bg`, `--color-error`, `--color-error-bg`, `--color-info`, `--color-chart-1` through `--color-chart-6`, `--color-heatmap-up`, `--color-heatmap-down`, `--color-heatmap-neutral`, `--color-overlay`, plus theme-specific typography/ornament/shape tokens.

### 5.1 Custom standard accents

- Light defaults to Deep Teal `#007676`; Dark defaults to bright teal `#55DAD0`. These are approved defaults, not custom choices.
- Custom accent entry is limited to Light and Dark. Users may choose provided swatches or enter a six-digit HEX value. A valid custom accent derives hover/active/selection/soft-background/focus shades and must pass required text and control contrast checks; invalid or low-contrast candidates are rejected with field-level feedback while preserving the last valid accent.
- Reset restores the active standard theme's default accent. A saved custom standard accent survives switching through specialty themes/header toggle and returning to that standard theme. Custom accents never change Y2K, Premium, or Cosmos palettes or any financial fact.

## 6. Charts, maps, and data visuals

- **Capital and account time series**: default to a line chart; provide total/individual-account switching and the owning capability's period choices. Label period, currency, source, freshness, and incomplete/pending points. Provide keyboard-focusable points and an accessible data table/list.
- **Candlesticks**: offered only when enough genuine chronological dated observations provide open/high/low/close. Never synthesize intraday observations. If insufficient, explain availability and keep the line/default view.
- **Allocation pie/donut**: slices only for positive asset accounts; credit debt is presented separately from positive asset slices. Include legend with label, value, and share; label the denominator; show unavailable share when the denominator is zero or misleading rather than fabricating a percentage.
- **Period change**: show absolute and percentage change with signs/currency context. Zero or misleading baselines produce an explicit unavailable percentage rather than infinity or a fake zero.
- **Planning summary and drill-down pies**: four independent plan/actual by income/expense views, with drill-down/Back interaction; never fabricate slices for missing categories and always show what the denominator represents. Tables remain the source of truth and stay accessible alongside charts.
- **Home capital plot and attention cards**: the plot exposes selected period, value, source/freshness, and missing observations through keyboard/focus and an accessible table; tooltips stay within the edge. Attention cards use a single row and distinguish projected risk from observed overrun by icon/text/shape rather than color alone. No global budget progress bars are required or implied.
- **Market strip**: show central bank key rate, IMOEX, USD/other relevant currencies, and precious metals with value, period, source, and freshness. Unavailable feeds are labeled; no placeholder price appears current and personal totals remain visible.
- **Separate MOEX equity and crypto maps**: tile intensity/size conveys signed return/weight information while text provides the instrument, signed value/return, and enough context for freshness/completeness. Crypto quotes/coverage are shown only from verified data; unsupported instruments are labeled, never invented.
- **Equity map selection and weighting**:
  - Display the top **four** eligible equities by weight globally; multiple top-four equities may come from the same industry/sector. No per-sector quota or sector label requirement suppresses them.
  - The selected weighting source is turnover or position value, owned by the user's profile preference and supplied from approved local/processed inputs. Entries missing the selected weight are excluded or flagged, never treated as zero weight.
  - Complete eligible equities remain visible when another instrument is incomplete/stale/unconvertible; incomplete/stale positions are flagged/excluded rather than zero-filled.
  - The expanded sector view groups verified equity instruments into the approved families plus Other: financials; oil and gas; IT and telecom; metals and mining; electric utilities; consumer; chemicals and petrochemicals; real estate and construction; transport; and Other for unmapped instruments. It provides filter/navigation controls, source/mapping-version provenance, and index-coverage caution rather than pretending full market coverage.
- **Heatmap accessibility**: intensity is never the only cue. Each map has keyboard navigation/focusable values and a table/list alternative; filtering and weighting controls are reachable; unavailable feeds degrade explicitly without hiding personal totals.
- **Missing values**: an unavailable chart/point/tile says why or that data is missing and keeps unrelated content usable. Never infer closing capital from cash flow or replace unavailable data with zero.

## 7. Support and Share placements

### 7.1 Home Support and Share row

- Support is an optional, themed, non-blocking, voluntary placement with no paid feature gates or forced prompt. Its services/actions/destinations are owned by `add-support`; no real payment destination URL may be invented, and unresolved recipient URLs remain open review items.
- One **quiet square Share button** sits beside the optional Support banner. The Share button's side equals the rendered banner height, including localized/expanded banner content, and both sides stay equal as content or layout changes. The entire square opens the Share preview; there is no nested action inside the square.
- When Support is hidden, the Share button remains available and the row reflows without preserving an empty placeholder for the absent banner. For this standalone state, propose the R5.1 reference's `136px` Share square as a responsive default rather than a fixed policy. Home owns the composition; Dashboard owns the preview content/clearing; Data Exchange owns PNG encoding/save; Personalization supplies theme tokens only where approved.
- Support reminders can be disabled in Settings through a simple user-initiated confirmation. The preference is respected in every placement; disabling reminders does not imply any payment/subscription state.

### 7.2 Planning Support placement

- In Planning, an eligible Support banner may occupy the adjacent half of the allocation-editor region. It appears only when the owner's complete comparison data and support eligibility conditions are satisfied; missing comparison inputs suppress it rather than inventing a comparison.
- The banner keeps the heading/heart region and stacked service actions legible, wraps long localized text, and never overlaps or narrows the allocation values into unreadable columns. Support owns eligibility/content; Planning owns the layout; Dashboard's Home share square is not duplicated here.

### 7.3 Share preview and PNG export

- Opening the Share square displays a local preview built from the active profile's real selected-period totals and historical observations through existing owners. Suggested presets include period and independent metrics: income, expenses, closing balance, capital change, actual delta, and an optional compact cumulative-delta chart. Size, 1:1 aspect ratio, presets, and a 1080px PNG are suggested defaults, not permission to fabricate values.
- Every metric and date/period label must make clear what is shown and whether data is incomplete/missing. Closing capital is never inferred from cash flow; missing conversion/history shows a labeled gap, not zero. Preview and actual exported image use the same approved content and must remain synchronized; export is disabled when there is no content.
- Export is local save only: no public link, posting, upload, or network publication. The UI explains that the exported PNG is unencrypted and can disclose derived information (for example, a cumulative-delta curve can reveal cash flow even if numeric totals are hidden). A separate export rendering surface uses an allowlist only and never screenshots the desktop. Identifiers, private paths, AI context, raw transaction details, hidden layers/text, and sensitive metadata are excluded.
- Cancellation, overwrite, write failure, missing data, and optional Support being disabled are handled explicitly. Open previews and transient share content clear on logout/profile switch and never leak to another profile.

## 8. Five complete themes

All five themes ship together at first product release (Q16) with complete semantic token sets. Names are Light, Dark, Y2K, Premium, and Cosmos; labels use semantic localization keys where appropriate, with owner-approved localized labels (for example, localized Russian for the Premium direction). The values below are proposed engineering defaults; section 5 verification applies to actual implementation values.

### 8.1 Theme directions and switching

| Theme | Direction and ornament |
|---|---|
| Light | Clean neutral daylight workspace, Deep Teal `#007676` default accent, minimal 1px borders, soft dialog/menu elevation; ideal for long spreadsheet sessions |
| Dark | Low-glare dark slate workspace, bright teal `#55DAD0` default accent, clear hierarchy without pure-black harshness |
| Y2K | Windows 95 visual language: classic gray surfaces, square 0px controls, 1px raised/inset bevels (light top/left, dark bottom/right), navy title/selection cues, Tahoma/MS Sans Serif-like local stack; no glossy early-2000s rewrite |
| Premium | Dark espresso/parchment-like warm dark surfaces, restrained gold rules and accents, serif headings, one coin glyph as the decorative signature; ornament never covers dense numerals |
| Cosmos | True `#000000` background, sparse low-contrast stars as CSS decoration, cool starlight accents, minimal glow, no remote textures; stars/glow respect reduced motion and stay away from dense numbers/focus |

- **Header theme toggle** switches only standard themes: Light and Dark toggle each other; Y2K switches to Dark; Premium and Cosmos switch to Light. It previews/persists the destination standard theme, retains that standard theme's saved custom accent if any, and never changes locale or financial facts.
- Settings presents all five themes together as previews. No theme is a later download, network request, or separate release. Theme selection and derived accent state are profile-scoped and clear transient preview state on logout/profile switch.

### 8.2 Measured proposed contrast summary

These measurements cover the proposed values in the tables below against all listed surfaces for the theme. They are candidate defaults, not a substitute for final foreground/background and chart-adjacency verification. `Min chart` is the lowest contrast of any chart series against any listed surface.

| Theme | Min text | Min muted text | Min accent | On-accent text | Min focus | Min border-strong | Min chart |
|---|---:|---:|---:|---:|---:|---:|---:|
| Light | 14.66:1 | 5.89:1 | 4.73:1 | 5.45:1 | 8.16:1 | 3.12:1 | 4.50:1 |
| Dark | 14.25:1 | 7.76:1 | 9.15:1 | 10.53:1 | 11.15:1 | 3.27:1 | 6.49:1 |
| Y2K | 11.54:1 | 6.25:1 | 8.80:1 | 16.01:1 | 8.80:1 | 11.54:1 | 3.73:1 |
| Premium | 15.26:1 | 9.36:1 | 8.37:1 | 8.68:1 | 12.10:1 | 7.43:1 | 3.58:1 |
| Cosmos | 16.72:1 | 7.93:1 | 8.96:1 | 9.13:1 | 12.06:1 | 3.15:1 | 8.96:1 |

### 8.3 Light tokens (proposed)

| Token | Value |
|---|---|
| `--color-bg` | `#FFFFFF` |
| `--color-surface` | `#F5F7FA` |
| `--color-surface-raised` | `#FFFFFF` |
| `--color-surface-sunken` | `#ECEFF3` |
| `--color-border` | `#C9D0D9` |
| `--color-border-strong` | `#7C8898` |
| `--color-text` | `#1A1D21` |
| `--color-text-muted` | `#525C69` |
| `--color-text-inverse` | `#FFFFFF` |
| `--color-accent` | `#007676` |
| `--color-accent-text` | `#FFFFFF` |
| `--color-focus` | `#004F4F` |
| `--color-selection` | `#D5ECEC` |
| `--color-positive` | `#156B34` |
| `--color-positive-bg` | `#E6F4EA` |
| `--color-negative` | `#B3261E` |
| `--color-negative-bg` | `#FCE8E6` |
| `--color-warning` | `#805500` |
| `--color-warning-bg` | `#FFF4D6` |
| `--color-error` | `#B3261E` |
| `--color-error-bg` | `#FCE8E6` |
| `--color-info` | `#005B63` |
| `--color-chart-1..6` | `#007676`, `#A15C00`, `#2F6DB3`, `#A23B72`, `#586B1F`, `#6E56A8` |
| `--color-heatmap-up/down/neutral` | `#156B34`, `#B3261E`, `#E6E9EE` |
| `--color-overlay` | `rgba(26, 29, 33, 0.45)` |

### 8.4 Dark tokens (proposed)

| Token | Value |
|---|---|
| `--color-bg` | `#0F1115` |
| `--color-surface` | `#171B22` |
| `--color-surface-raised` | `#1E242E` |
| `--color-surface-sunken` | `#0B0D11` |
| `--color-border` | `#3A4452` |
| `--color-border-strong` | `#657488` |
| `--color-text` | `#F2F5F8` |
| `--color-text-muted` | `#AEB8C4` |
| `--color-text-inverse` | `#10131A` |
| `--color-accent` | `#55DAD0` |
| `--color-accent-text` | `#061A1A` |
| `--color-focus` | `#9AE8E2` |
| `--color-selection` | `#193F3E` |
| `--color-positive` | `#6FD08C` |
| `--color-positive-bg` | `#133122` |
| `--color-negative` | `#FF8A80` |
| `--color-negative-bg` | `#3A1715` |
| `--color-warning` | `#F5C26B` |
| `--color-warning-bg` | `#3A2D12` |
| `--color-error` | `#FF8A80` |
| `--color-error-bg` | `#3A1715` |
| `--color-info` | `#55DAD0` |
| `--color-chart-1..6` | `#55DAD0`, `#FF8A80`, `#9AD56F`, `#FFC56B`, `#C29BFF`, `#E48CB8` |
| `--color-heatmap-up/down/neutral` | `#3D8F5C`, `#B04A43`, `#2A313C` |
| `--color-overlay` | `rgba(0, 0, 0, 0.6)` |

### 8.5 Y2K tokens (proposed)

| Token | Value |
|---|---|
| `--color-bg` | `#C0C0C0` |
| `--color-surface` | `#C0C0C0` |
| `--color-surface-raised` | `#D4D0C8` |
| `--color-surface-sunken` | `#FFFFFF` |
| `--color-border` | `#808080` |
| `--color-border-strong` | `#000000` |
| `--color-text` | `#000000` |
| `--color-text-muted` | `#3A3A3A` |
| `--color-text-inverse` | `#FFFFFF` |
| `--color-accent` | `#000080` |
| `--color-accent-text` | `#FFFFFF` |
| `--color-focus` | `#000080` (paired light inner edge) |
| `--color-selection` | `#000080` (selected text uses inverse) |
| `--color-positive` | `#005800` |
| `--color-positive-bg` | `#C8E0C8` |
| `--color-negative` | `#8B0000` |
| `--color-negative-bg` | `#F0D0D0` |
| `--color-warning` | `#5E3B00` |
| `--color-warning-bg` | `#E8DDB0` |
| `--color-error` | `#8B0000` |
| `--color-error-bg` | `#F0D0D0` |
| `--color-info` | `#000080` |
| `--color-chart-1..6` | `#000080`, `#8B0000`, `#006400`, `#7A4F00`, `#5B2A86`, `#006666` |
| `--color-heatmap-up/down/neutral` | `#006400`, `#8B0000`, `#A0A0A0` |
| `--color-overlay` | `rgba(0, 0, 0, 0.45)` |

Y2K uses 0px control radii, classic beveled button faces, and a local Tahoma/MS Sans Serif-style stack. Bevels never replace focus indication or reduce contrast.

### 8.6 Premium tokens (proposed)

| Token | Value |
|---|---|
| `--color-bg` | `#0B0906` |
| `--color-surface` | `#15110B` |
| `--color-surface-raised` | `#1E1810` |
| `--color-surface-sunken` | `#070604` |
| `--color-border` | `#6B5630` |
| `--color-border-strong` | `#C4A557` |
| `--color-text` | `#F7EEDB` |
| `--color-text-muted` | `#CDBB9A` |
| `--color-text-inverse` | `#1B140A` |
| `--color-accent` | `#D4AF37` |
| `--color-accent-text` | `#1B140A` |
| `--color-focus` | `#F1D47A` |
| `--color-selection` | `#3A2E17` |
| `--color-positive` | `#7FCB9A` |
| `--color-positive-bg` | `#173222` |
| `--color-negative` | `#F08A7A` |
| `--color-negative-bg` | `#3A1B16` |
| `--color-warning` | `#E8B95C` |
| `--color-warning-bg` | `#3A2E12` |
| `--color-error` | `#F08A7A` |
| `--color-error-bg` | `#3A1B16` |
| `--color-info` | `#C7B98F` |
| `--color-chart-1..6` | `#D4AF37`, `#C97B4A`, `#7FB3A6`, `#B88FD6`, `#E6D3A3`, `#8B6B3F` |
| `--color-heatmap-up/down/neutral` | `#4D8F68`, `#A95848`, `#2A2217` |
| `--color-overlay` | `rgba(0, 0, 0, 0.65)` |

Premium uses local serif headings, system sans for dense tables/controls, restrained gold rules, small radii, and one coin glyph. Gold ornament never becomes a gradient/pattern behind amounts.

### 8.7 Cosmos tokens (proposed)

| Token | Value |
|---|---|
| `--color-bg` | `#000000` |
| `--color-surface` | `#08090C` |
| `--color-surface-raised` | `#101218` |
| `--color-surface-sunken` | `#000000` |
| `--color-border` | `#2A2F3A` |
| `--color-border-strong` | `#59647A` |
| `--color-text` | `#F2F2F2` |
| `--color-text-muted` | `#A3A9B5` |
| `--color-text-inverse` | `#05070B` |
| `--color-accent` | `#8AB4FF` |
| `--color-accent-text` | `#06101F` |
| `--color-focus` | `#B9D0FF` |
| `--color-selection` | `#1B2A4A` |
| `--color-positive` | `#7EE0A1` |
| `--color-positive-bg` | `#0F2A1C` |
| `--color-negative` | `#FF9A9A` |
| `--color-negative-bg` | `#321418` |
| `--color-warning` | `#F3CC7A` |
| `--color-warning-bg` | `#322712` |
| `--color-error` | `#FF9A9A` |
| `--color-error-bg` | `#321418` |
| `--color-info` | `#8AB4FF` |
| `--color-chart-1..6` | `#8AB4FF`, `#C7A6FF`, `#7EE0A1`, `#FFD27A`, `#FF9AB8`, `#7ADCE0` |
| `--color-heatmap-up/down/neutral` | `#3E8E62`, `#A84D55`, `#1C2029` |
| `--color-overlay` | `rgba(0, 0, 0, 0.7)` |

## 9. Error, empty, loading, offline, and sensitive-data states

| Situation | UI behavior |
|---|---|
| Wrong password or damaged profile | Neutral message covering wrong password or damaged file; no profile details; focus on password; never overwrite |
| Unsupported profile version | Clear unsupported-version message; refuse to open; no overwrite |
| Concurrent writer/save failure | State what failed, whether data was saved, and how to recover; preserve the last valid file |
| Backup cannot be written | Report unavailable/full storage; preserve older copies; do not claim pruning occurred |
| No expenses denominator | Show "No expenses"/not applicable; never divide by zero or show a fabricated numeric result |
| Insufficient coverage/chart history | Show available closed-month/sample count; hide average/unavailable visual when none; mark incomplete when inputs are missing |
| No holdings/unknown instrument | Explanatory empty state; unknown instruments marked; manual asset path where ownership allows |
| Offline/provider outage | Other features remain usable; show cached age/freshness and incomplete capital; no synthetic zeros |
| Import preview duplicate/error | Highlight row-level errors/possible duplicates; cancel leaves state unchanged; never partial-write silently |
| Export/Share warning | Explain that exported PNG/XLSX is outside encrypted protection; state derived disclosure; exclude sensitive content |
| Share preview missing content | Show labeled gap/unavailable metric; disable export if there is no content; never zero-fill missing capital/change |
| AI permission denied | Explain denied scope before transmission; no forbidden data sent; no mutation |
| AI stale/cancelled/cross-profile proposal | Reject visibly and state no changes applied; require fresh preview/revalidation where applicable |
| Support comparison missing | Suppress conditional Planning support placement; never invent a comparison or banner |
| Category archived | Historical rows retain label via stable ID; new-entry suggestions exclude archived |
| Theme/custom accent invalid | Field-level explanation; retain the last valid token set; Settings remains operable |
| Missing localization key | Safe fallback string or neutral label; never expose raw keys or private data |
| Profile switch/logout/close | Clear transient dialogs, share previews, suggestions/history overlays, unpublishing state, and in-flight preference effects |
| Empty/loading/disabled | Legible, layout-stable placeholders; disabled controls give a reason where needed; no fake totals or data |

## 10. Localization and formatting

- Russian and English UI ship at launch; the active locale is stored per profile. Authored strings use semantic identifiers rather than English text. Repository specifications include English glosses for localized contract text; runtime catalogs hold localized strings.
- Changing locale updates navigation, labels, dialogs, errors, keyboard hints, dates, numbers, currency presentation, and plural forms immediately without changing user-authored names, comments, categories, account labels, service names, or financial facts.
- Missing translations fall back safely while keeping controls operable. Long Russian/English strings wrap in bounded regions and never clip primary actions or force page-wide horizontal overflow.
- Formatting changes presentation only: it must not alter period/calendar semantics, stored currency facts, conversion behavior, or planning close boundaries.

## 11. Accessibility and theme acceptance checklist

- [ ] All six destinations, sidebar collapse/expand, header controls, Settings sections/controls, and AI Chat Back/New chat are keyboard operable with visible focus in all five themes.
- [ ] AI Chat replaces section navigation with conversation list/New chat/Back without losing focus or navigation state.
- [ ] Statement entry supports immediate type choice, two-character bounded suggestions, one/two-character Backspace transitions, Tab accepting only a highlighted suggestion, Enter validate/commit/new row, and focus/input preservation on error.
- [ ] Positive/negative values, warnings, selections, attention cards, map tiles, and chart data remain understandable without color alone.
- [ ] Monetary columns use tabular numerals and remain readable in every theme; long values wrap/expose detail without clipping numeric meaning or expanding the whole page.
- [ ] Layouts remain operable at 720x480, 920-1109px, 1110-1279px, at least 1280px, and under zoom without page-wide horizontal scrolling; focus survives breakpoint changes.
- [ ] Empty, loading, offline, pending-rate, stale-price, validation, unavailable-denominator, and error states are legible and non-deceptive; no synthetic zeros or inferred closing capital.
- [ ] Charts, heatmaps, and attention cards have keyboard-accessible table/list alternatives with value, period, source, freshness, and trend/sign labels; tooltips are edge-aware and never the only route to data.
- [ ] Equity map shows the top four eligible equities globally without a per-sector quota; weighting and missing-weight handling match Market Data and Dashboard ownership; the expanded map grouping includes the approved sectors plus Other with filtering.
- [ ] Home Share square matches rendered Support banner height at varying content heights, remains available with Support hidden, and has no nested action or empty Support placeholder.
- [ ] Planning Support appears only when eligible and cooperates with the half-width allocation editor without overlapping or shrinking values unreadably.
- [ ] Share preview and PNG export match exactly; date/period, currency, metric meanings, and gaps are labeled; missing data is never zero-filled; export is local, allowlisted, disabled without content, and clears on profile switch/logout.
- [ ] Support reminders can be disabled by a user-initiated confirmation and no paid gates or invented payment URLs exist.
- [ ] All five themes expose complete semantic token sets and can be previewed together; Light defaults to `#007676`, Dark to `#55DAD0`; Y2K uses Windows 95-style flat beveled gray/navy cues; Premium uses restrained dark/gold ornament with a coin glyph; Cosmos uses true black, sparse stars, and minimal glow; custom accents affect only Light/Dark.
- [ ] Header theme toggle follows Light/Dark mutual toggle, Y2K to Dark, Premium/Cosmos to Light, preserves the destination standard custom accent, and changes no financial fact.
- [ ] Reduced-motion preference disables nonessential transitions, star twinkle, glow, shimmer, and ornament motion in every theme.
- [ ] Profile switching isolates theme, accents, locale, sidebar, map, weighting, and other visual preferences; late preference completions are rejected and transient UI state is cleared.
- [ ] Contrast ratios are verified for final token values and every real foreground/background pair before release; proposed measurements in this document are not a substitute for that validation.
