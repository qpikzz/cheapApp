# CheapApp design system

This document defines the planned desktop layout, keyboard behavior, table states, accessible color and theme tokens, charts, error/empty states, and the five complete theme directions. It is a design specification for M1; **no feature UI is implemented at B0**. B0 intentionally renders only a blank neutral `main[data-testid="cheapapp-blank-root"]` element. Engineering defaults proposed here are reversible; owner decisions Q15 (fixed MVP layout, visual styling through themes) and Q16 (ship all five themes together) are binding.

## 1. Layout principles

- **Fixed MVP desktop layout** across profiles (Q15): navigation and information architecture do not change by profile; only visual tokens change.
- **Six destinations**: Home, Statement, Accounts, Planning, AI Chat, and Settings.
- **AI Chat exception**: selecting AI Chat replaces the section sidebar with the conversation list and provides a clear Back control. Other destinations keep the fixed sidebar/navigation.
- **No layout customization or theme editor in MVP**; these are post-MVP candidates only.
- **Comfortable density with breathing room**: the Statement table is dense but leaves visual spacing and spare blank grid cells at the bottom. Blank placeholders never create transactions.
- **No remote assets**: use local/system fonts and local assets only. Theme decoration never requires network access.
- **Minimum window**: the shell declares 1100×720 default with 720×480 minimum; layouts must remain usable at the minimum and when resized, without horizontal page scrolling for primary navigation.
- **Profile isolation**: a user's theme is stored per profile and must not leak into another profile.

### Screen layout map

| Destination | Layout summary |
|---|---|
| Home | Dashboard: lead with total capital, period change, current-month spending, planning status, and actionable attention items (overrun warnings appear only here). Secondary band shows central bank key rate, IMOEX, USD and relevant currency and precious-metal prices. Lower area has distinct MOEX equity and crypto heatmaps. Optional themed, non-blocking support placement. |
| Statement | Top toolbar: period selector (single month or arbitrary period), search including comments, filter, sort, add/duplicate/undo. Body: dense grid with fixed header row, editable cells, row-level validation, dependent suggestion list by type and parent, spare blank rows at the bottom. |
| Accounts | Header: total value, period selector (week, month, year, custom), period change (absolute and percentage). Allocation pie plus switchable total/account time series (line chart default; candlesticks only with enough genuine observations). Account list/cards with type icons, native currency, share, latest observation or holdings valuation, and observation editor. |
| Planning | Month/year navigation including future months. Plan source actions (blank, copy previous plan, copy previous actuals). Plan vs actual table with expandable category rows exposing child amounts and remaining unallocated; side-by-side totals, share and monthly chart, category/subcategory breakdown, editable allocation percentages per destination account. Conditional support footer only when eligible. |
| AI Chat | Sidebar replaced by profile-scoped conversation list plus Back. Conversation history, permission/setup indicators, bounded tool requests, proposal preview cards with exact before/after diff and Apply/Cancel (Apply requires explicit confirmation). |
| Settings | Grouped sections: Profile and password; Display currency; Categories (parent/subcategory create/edit/archive); Backup location and toggle; Import/export; Market refresh preferences; AI connection and data permissions; Style/theme; Support reminders with user-initiated disable confirmation. |

## 2. Typography, spacing, and shape tokens

These structural tokens are shared; each theme supplies color and expressive tokens.

| Token group | Proposed default |
|---|---|
| Font stack (UI) | `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |
| Font stack (numeric emphasis) | Same stack with `font-variant-numeric: tabular-nums lining-nums` for monetary columns and tables |
| Type scale | 12px caption/meta, 13px dense table body, 14px body, 16px section heading, 20px screen title, 28px headline metric; line height 1.35–1.5 |
| Spacing scale | 4px base: 4, 8, 12, 16, 24, 32, 48 |
| Control heights | 28px dense table cells minimum; 32px inputs/buttons; 36px primary actions |
| Focus ring | 2px solid focus token with 2px offset; always visible on keyboard focus and never removed without a replacement indicator |
| Motion | 120–200ms for ordinary state changes; honor `prefers-reduced-motion` by disabling nonessential transitions, star twinkle, and animated chart transitions |
| Touch/keyboard targets | Interactive controls at least 24×24 CSS px with clear labels; keyboard operability mandatory |

Themes may switch heading typeface (for example Premium serif headings) but must preserve the minimum sizes, tabular numerals, contrast, and reduced-motion behavior.

## 3. Keyboard behavior

- **Navigation**: all six destinations, toolbar actions, dialogs, suggestion lists, tables, charts, heatmaps, and settings controls are reachable and operable by keyboard. Use logical tab order and visible focus.
- **Statement entry**:
  - `Tab` advances to the next empty editable cell; standard reverse tab moves backward.
  - `Enter` validates and commits the current row, then starts a new row.
  - Validation errors keep focus in place and never discard input.
  - Suggestion menus open with keyboard and support arrow/Enter/Escape without trapping focus.
  - Search/filter/sort remain keyboard accessible; edits, deletions, and undo work under active filters.
  - Blank spare grid rows are never persisted as transactions.
- **Tables**: grid/list semantics with accessible headers; row selection and actions do not rely on hover.
- **Dialogs and confirmations**: focus is moved to the confirmation, Escape cancels without mutation, and focus returns to the invoking control.
- **Charts and heatmaps**: provide keyboard-focusable data alternatives (accessible table or list with value, period, source, freshness, and trend labels). Color and hover are never the only path to information.
- **AI Chat**: conversation list, message log, proposal preview, Apply, Cancel, and Back are keyboard operable; applying requires explicit confirmation.
- **Closed-month edits and destructive actions**: warn before commit; confirmation is keyboard operable; cancellation changes nothing.
- **Support reminders**: non-blocking themed regions; dismiss/disable controls are keyboard reachable; no unsolicited modal traps focus.

## 4. Table states

The dense Statement table and other data grids must define and visibly distinguish:

| State | Behavior |
|---|---|
| Normal | Alternate row separation via border/surface tokens, readable tabular numerals, aligned amount columns with currency context, sticky header |
| Editing | Cell editor clearly focused; unsaved marker; `Enter`/`Tab` semantics as above |
| Validation error | Row-level message adjacent to the row, error token plus icon/text (not color alone); input preserved; focus remains usable |
| Over-allocation (planning) | Inline warning when child allocations exceed parent limit; parent remains limit, overage called out at edit time |
| Closed-month edit | Warning before edit; after confirmation, recalculate affected reports |
| Active search/filter/sort | Filter/search chips visible and removable; totals/rows reflect filter; edit/delete/duplicate/undo still correct and clearly scoped |
| Archived category reference | Historical rows display archived label resolved by stable ID; archived items absent from new-entry suggestions but visible with an archived indicator where referenced |
| Loading | Non-jumping skeleton or status text; controls indicate busy state; no fabricated data |
| Empty | Plain explanation with the next action (e.g., no rows in period, no accounts, no plans, no conversations) |
| Offline/pending | Pending/incomplete markers for missing rates or quotes; no silent partial totals; zero prices never fabricated |
| Stale/unsupported price | Visible label/icon; valuation marked incomplete where required |
| Duplicate pending import | Preview highlights possible duplicates and requires review; cancel leaves state unchanged |
| Undo state | Undo availability announced; bounded undo limits remain open (OQ-012) and must not imply infinite history |
| Overflow/truncation | Long comments/names wrap or provide accessible detail; numeric values never clipped ambiguously |

## 5. Accessible color and semantic token architecture

- Use semantic CSS custom properties, never raw color names in components. Themes override semantic tokens only.
- **Contrast targets**: body text at least 4.5:1 against its background; large text at least 3:1; essential UI boundaries, focus indicators, chart series against adjacent series at least 3:1 where feasible. Verify contrast during implementation; token values below are proposed defaults and must be validated.
- **Never rely on color alone**: pair positive/negative with signs (`+`/`−`), text labels, icons, or patterns; heatmaps use intensity plus labeled values and accessible tables; validation errors include text and icon.
- **Readable monetary columns**: tabular numerals, aligned decimals, explicit currency codes/symbols, right alignment for amounts; positive/negative markers and warnings remain readable in every theme.
- **Selection and focus**: selection background must not swallow text contrast; focus ring distinct from selection and accent.
- **Reduced motion**: respect prefers-reduced-motion in every theme, including Cosmos stars, Y2K glow/shimmer, and Premium ornament transitions.
- **Theme isolation**: theme tokens are scoped to the active profile; switching profiles relists tokens without leaking theme state.

### Core semantic tokens

Every theme defines at least:

`--color-bg`, `--color-surface`, `--color-surface-raised`, `--color-surface-sunken`, `--color-border`, `--color-border-strong`, `--color-text`, `--color-text-muted`, `--color-text-inverse`, `--color-accent`, `--color-accent-text`, `--color-focus`, `--color-selection`, `--color-positive`, `--color-positive-bg`, `--color-negative`, `--color-negative-bg`, `--color-warning`, `--color-warning-bg`, `--color-error`, `--color-error-bg`, `--color-info`, `--color-chart-1` through `--color-chart-6`, `--color-heatmap-up`, `--color-heatmap-down`, `--color-heatmap-neutral`, `--color-overlay`, plus expressive tokens for typography/ornament per theme.

### Common state rules

- Positive and negative states show sign, label, and color; negative warnings never rely on red alone.
- Error state includes icon, message, consequences (what failed, whether data saved, how to proceed).
- Warning state includes icon/text; overrun warnings appear only on Home.
- Selection uses token plus visible text/focus indicator.
- Disabled controls have reduced emphasis but remain legible and have an accessible reason/tooltip where relevant.

## 6. Chart and heatmap specification

- **Allocation pie**: slices for positive asset accounts; show credit debt separately from positive asset slices; provide legend with values and shares; label denominators; show unavailable percentage when the denominator is zero or misleading.
- **Total/account time series**: default to a line chart; switchable between total and individual accounts; selectable periods (week, month, year and related); label period, source, freshness, and currency.
- **Candlesticks**: offered only for intervals with enough genuine dated observations; use chronological open/high/low/close; never fabricate intraday data. If data is insufficient, state why and keep the line/default view.
- **Period change**: show absolute change and percentage change (for example 100 → 110 shows `+10` and `+10%`) with sign and currency; handle zero/misleading baselines by showing unavailable percentage rather than misleading infinity/zero.
- **Dashboard market sections**: separately display central bank key rate, IMOEX, USD and relevant currencies, and precious-metal prices with value, period, source, and freshness. No placeholder prices are passed off as current.
- **Heatmaps**: distinct MOEX equity and crypto heatmaps; tile size/intensity conveys value with accessible keyboard/table alternative listing each instrument's value/change; labels identify source and freshness; unavailable feeds degrade explicitly without hiding personal totals.
- **Accessibility**: every chart has a text/table alternative, keyboard navigation, non-color encoding (labels, values, signs/patterns), and reduced-motion-safe updates. Hover is never required.
- **Missing data**: show incomplete/unknown state, keep other features usable, and never substitute zero for unavailable.

## 7. Error, empty, loading, and offline states

| Situation | UI behavior |
|---|---|
| Wrong password or damaged profile | Neutral message: wrong password or damaged file; no profile details; focus on password field; no overwrite |
| Unsupported profile version | Clear unsupported-version message; refuse open; no overwrite |
| Concurrent writer/save failure | State what failed, whether data was saved, and how to proceed; preserve last valid file |
| Backup cannot be written | Report unavailable/full storage; older copies preserved; no pruning claimed |
| No expenses denominator | Show "No expenses"; avoid numeric division result |
| Insufficient coverage history | Show available closed month count; hide average if none; incomplete result when inputs missing |
| No holdings / unknown instrument | Explanatory empty state; unknown instrument marked; manual asset option where applicable |
| Offline / provider outage | Other features usable; show cached data age/freshness; mark incomplete capital; no synthetic zeros |
| Import preview errors/duplicates | Highlight row-level errors and possible duplicates; cancel leaves state unchanged; no silent partial import |
| Export warning | Clear notice that exported XLSX is outside encrypted protection; exclude secrets |
| AI permission denied | Explain denied scope; no forbidden data sent; no mutation |
| AI stale/cancelled/cross-profile proposal | Reject visibly; state no changes applied |
| Support reminder missing comparison data | Suppress conditional Planning footer; never invent comparison |
| Category archived | Historical rows retain label via ID; new suggestions exclude archived |
| Empty/loading | Legible, layout-stable placeholders; no fake totals; keyboard focus remains stable |

## 8. Five complete theme directions

All five themes must ship together at first product release (Q16). Each theme defines the full semantic token set above; illustrative values below are proposed engineering defaults to be contrast-tested before implementation. Theme direction names are binding: Light, Dark, Y2K, Premium, Cosmos.

Essential control boundaries use `--color-border-strong`. The proposed values below were rechecked against the project's 3:1 non-text contrast target after correcting Light, Dark, and Cosmos (initial Light and Cosmos values measured 2.96:1 and 2.71:1 against `--color-bg` and also failed against some adjacent surfaces). Measured `--color-border-strong` contrast per surface:

| Theme | vs `--color-bg` | vs `--color-surface` | vs `--color-surface-raised` | vs `--color-surface-sunken` |
|---|---|---|---|---|
| Light | 3.60:1 | 3.36:1 | 3.60:1 | 3.12:1 |
| Dark | 3.97:1 | 3.62:1 | 3.27:1 | 4.08:1 |
| Y2K | 6.69:1 | 7.30:1 | 7.07:1 | 6.04:1 |
| Premium | 8.40:1 | 7.94:1 | 7.43:1 | 8.55:1 |
| Cosmos | 3.53:1 | 3.35:1 | 3.15:1 | 3.53:1 |

Re-verify these ratios when tokens change and in the release theme review; the blank B0 shell does not use these theme tokens.

### 8.1 Light

- **Direction**: clean daylight workspace with neutral gray surfaces and a calm blue accent; ideal for long spreadsheet-replacement sessions.
- **Typography/ornament**: system sans; minimal 1px borders; no ornament; radii 6px; soft elevation only on dialogs/menus.
- **Tokens (proposed)**:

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
| `--color-accent` | `#1F5FBF` |
| `--color-accent-text` | `#FFFFFF` |
| `--color-focus` | `#0B57D0` |
| `--color-selection` | `#DCE8FB` |
| `--color-positive` | `#156B34` |
| `--color-positive-bg` | `#E6F4EA` |
| `--color-negative` | `#B3261E` |
| `--color-negative-bg` | `#FCE8E6` |
| `--color-warning` | `#805500` |
| `--color-warning-bg` | `#FFF4D6` |
| `--color-error` | `#B3261E` |
| `--color-error-bg` | `#FCE8E6` |
| `--color-info` | `#1F5FBF` |
| `--color-chart-1..6` | `#1F77B4`, `#D62728`, `#2CA02C`, `#FF7F0E`, `#9467BD`, `#8C564B` |
| `--color-heatmap-up/down/neutral` | `#156B34`, `#B3261E`, `#E6E9EE` |
| `--color-overlay` | `rgba(26, 29, 33, 0.45)` |

### 8.2 Dark

- **Direction**: low-glare dark slate with cool blue accent; clear hierarchy without pure-black harshness.
- **Typography/ornament**: system sans; subtle 1px borders; radii 6px; restrained shadows; focus ring bright enough on dark surfaces.
- **Tokens (proposed)**:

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
| `--color-accent` | `#8AB4FF` |
| `--color-accent-text` | `#0A1A33` |
| `--color-focus` | `#A9C7FF` |
| `--color-selection` | `#26406B` |
| `--color-positive` | `#6FD08C` |
| `--color-positive-bg` | `#133122` |
| `--color-negative` | `#FF8A80` |
| `--color-negative-bg` | `#3A1715` |
| `--color-warning` | `#F5C26B` |
| `--color-warning-bg` | `#3A2D12` |
| `--color-error` | `#FF8A80` |
| `--color-error-bg` | `#3A1715` |
| `--color-info` | `#8AB4FF` |
| `--color-chart-1..6` | `#6FA8FF`, `#FF8A80`, `#6FD08C`, `#FFC56B`, `#C29BFF`, `#E48CB8` |
| `--color-heatmap-up/down/neutral` | `#3D8F5C`, `#B04A43`, `#2A313C` |
| `--color-overlay` | `rgba(0, 0, 0, 0.6)` |

### 8.3 Y2K

- **Direction**: early-2000s desktop optimism: icy cyan backgrounds, saturated blue/magenta accents, chunky beveled edges, subtle glossy header treatment, rounded 10px controls, and playful but legible iconography. Decorative cues must never reduce contrast or motion safety.
- **Typography/ornament**: system sans with slightly heavier headings; 1px light top/left highlight and dark bottom/right bevel; optional restrained gloss gradient on primary buttons; no blinking or autoplay animation; reduced motion removes shimmer/transition.
- **Tokens (proposed)**:

| Token | Value |
|---|---|
| `--color-bg` | `#EAF7FF` |
| `--color-surface` | `#FFFFFF` |
| `--color-surface-raised` | `#F7FCFF` |
| `--color-surface-sunken` | `#D7EDFA` |
| `--color-border` | `#4D7EA8` |
| `--color-border-strong` | `#245A85` |
| `--color-text` | `#081B30` |
| `--color-text-muted` | `#31506B` |
| `--color-text-inverse` | `#FFFFFF` |
| `--color-accent` | `#006EBF` |
| `--color-accent-text` | `#FFFFFF` |
| `--color-focus` | `#004F8A` |
| `--color-selection` | `#BFE8FF` |
| `--color-positive` | `#066A42` |
| `--color-positive-bg` | `#D9F4E6` |
| `--color-negative` | `#9E0045` |
| `--color-negative-bg` | `#FFDDEB` |
| `--color-warning` | `#7A4600` |
| `--color-warning-bg` | `#FFF0CC` |
| `--color-error` | `#9E0045` |
| `--color-error-bg` | `#FFDDEB` |
| `--color-info` | `#006EBF` |
| `--color-chart-1..6` | `#006EBF`, `#C40067`, `#008A78`, `#C96A00`, `#6A3FC0`, `#4D7EA8` |
| `--color-heatmap-up/down/neutral` | `#087A4B`, `#B0004F`, `#CFE5F2` |
| `--color-overlay` | `rgba(8, 27, 48, 0.45)` |

### 8.4 Premium

- **Direction**: dark espresso and warm parchment with deliberate gold ornament, fine double rules, and refined serif headings. Ornamentation is intentional and limited to borders, rules, and typographic emphasis; monetary readability and focus remain paramount.
- **Typography/ornament**: local serif heading stack (`Georgia, "Times New Roman", serif`) for titles, system sans for dense tables and controls; 2px radius; hairline gold rules; no noisy textures behind numerals; reduced motion removes ornament transitions.
- **Tokens (proposed)**:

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

### 8.5 Cosmos

- **Direction**: true `#000000` background with sparse stars and minimal glow; deep-space calm with cool starlight accents. Stars are sparse, low-contrast decorations behind surfaces, never behind dense numerals or focus targets, and never animate when reduced motion is requested.
- **Typography/ornament**: system sans, wide letter spacing only for short labels, radii 8px, subtle glow limited to focus/primary accents, star field as CSS decoration disabled for reduced motion; no remote textures.
- **Tokens (proposed)**:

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

## 9. Support placements and reminder styling

- **Home**: optional, themed, non-blocking voluntary contribution placement; never an unsolicited modal or notification.
- **Planning footer**: additional conditional placement only when actual delta is positive and higher than the previous month's actual delta; suppress entirely when comparison data is missing.
- **Settings**: user can disable reminders with a simple confirmation initiated by the user; the preference is honored in every placement.
- **Content limits**: no subscriptions or paid feature gates; no external transmission of financial state; never invent a payment URL; destination/provider remain open (OQ-015).

## 10. Accessibility and theme acceptance checklist

- [ ] All six destinations operable by keyboard with visible focus in all five themes.
- [ ] Statement entry works keyboard-only (`Tab` next empty cell, `Enter` validate/commit/new row) without losing input on error.
- [ ] Positive/negative values, warnings, selections, and chart data remain understandable without color.
- [ ] Monetary columns align/use tabular numerals and remain readable over every background.
- [ ] Empty, loading, offline, pending-rate, stale-price, validation, and error states are legible and non-deceptive.
- [ ] Charts and heatmaps have keyboard-accessible tabular alternatives with source/freshness labels.
- [ ] Reduced-motion preference disables nonessential motion/glow/star animation.
- [ ] Switching profiles isolates themes; no theme leakage.
- [ ] No placeholder market prices presented as current; unavailable data degrades without hiding personal totals.
- [ ] Contrast ratios verified for the final token values before release.
