# Design System

A reusable design system for calm, dense, work-focused web apps. Copy this file into a project as `DESIGN.md`, paste the [token sheet](#token-sheet) into its global stylesheet, and fill in the sections marked **Project:** with that product's specifics.

Treat the code as the source of truth: when a project's tokens and this document disagree, update the document.

## The idea

**A plan on vellum, drawn in graphite, marked up with a highlighter and a red pencil.**

The UI should feel like a well-kept paper document: mostly monochrome, quiet, dense enough to work in, with colour used only where it means something.

Every screen is made of four materials:

| Material | Role | Tokens |
| --- | --- | --- |
| **Paper**, the desk | App background, sidebars, columns, group headers | `paper`, `paper-deep` |
| **Sheet**, what you draw on | Main content area, cards, tables, drawers, menus | `sheet` |
| **Graphite** | Text, rules, primary buttons | `ink`, `ink-soft`, `pencil`, `faint`, `rule`, `rule-soft` |
| **Highlighter** and **red pencil** | Marks for where you are and what needs you, and for what's late, wrong or destructive | `mark`, `mark-soft`, `redline`, `redline-soft` |

## Principles

1. **The highlighter is the only accent.** Yellow marks where you are (the active nav item, the active tab, "today") and what needs you (unread counts). It is never decoration, and appears only a few times on a screen.
2. **Red pencil means late, wrong or destructive.** Use it for overdue, urgent, errors and delete actions, and nothing else.
3. **Colour carries meaning, so shape carries it too.** Any category shown in colour also gets a distinct shape, icon or label, so it still reads in greyscale, in print and for colour-blind users.
4. **Edits save themselves.** Where it's safe, fields save on change or blur, and a quiet "Saving…" / "Saved" confirms it. Keep explicit Save buttons for forms where a half-finished edit would do harm.
5. **Dense, but with room to breathe.** `text-sm` is the body size. Separate things with rules and paper/sheet contrast, not big gaps or heavy boxes.
6. **Light hand on chrome.** Hairline borders, shadows only on things that float, no gradients in the UI and no heavy icons.

## Colour

### Core palette

| Token | Hex | Use |
| --- | --- | --- |
| `paper` | `#ECEEE9` | App background, sidebar, columns, and the browser `theme-color` |
| `paper-deep` | `#E1E4DD` | Hover and pressed states on paper |
| `sheet` | `#FBFBF8` | Content surfaces, and the text colour on `ink` buttons |
| `ink` | `#1D2125` | Primary text, primary buttons, focus outline, active underline |
| `ink-soft` | `#3A4046` | Primary-button hover, slightly softer body text |
| `pencil` | `#5E666D` | Secondary text: labels, metadata, counts, inactive tabs |
| `faint` | `#8A9198` | Placeholders and deliberately receding text only (see [Contrast](#contrast)) |
| `rule` | `#D4D8D0` | Borders and dividers |
| `rule-soft` | `#E6E9E3` | Row dividers inside lists, resting card borders |
| `mark` | `#F3D63A` | The highlighter |
| `mark-soft` | `#FAEEA6` | Softer highlight, e.g. a drop target |
| `redline` | `#C23A22` | Overdue, urgent, errors, destructive actions |
| `redline-soft` | `#F7E3DD` | Background for error boxes and danger hover |

Text selection uses the highlighter: `mark` background with `ink` text.

### Semantic colour set

For anything users categorise by colour (statuses, labels, tags, owners), use one fixed set of eight. Each is dark enough to read as text on paper and to hold a white glyph on top.

| Name | Hex |
| --- | --- |
| gray | `#6B737A` |
| blue | `#2F6FB3` |
| violet | `#6A52B8` |
| pink | `#B0457C` |
| red | `#B8402C` |
| amber | `#A8740C` |
| green | `#2F8150` |
| teal | `#23797A` |

- Give every item a sensible default colour: neutral for "not started", green for "done", and the others in a fixed order for anything in between, so neighbouring items never share a colour.
- Show user-chosen colours as a small dot or swatch on a neutral chip, never as a large filled background.
- Avatars without photos use a muted version of this set, picked from a hash of the name, with initials in `sheet` and a 2px `sheet` ring so stacked avatars separate.

**Project (Fernhill admin):**

| Category | Token | Hex | Shape |
| --- | --- | --- | --- |
| Account active | `cat-green` | `#2F8150` | Filled circle with a check |
| Account invited | `cat-blue` | `#2F6FB3` | Half-filled circle |
| Account suspended | `cat-gray` | `#6B737A` | Circle struck through |
| Teams | next unused colour in the fixed order blue, violet, teal, amber, pink, green, red, gray | — | Filled square tile (a group), or a dot on a label chip |

### Contrast

Measured against WCAG 2.1 (normal text needs 4.5:1):

| Text | On sheet | On paper |
| --- | --- | --- |
| `ink` | 15.6 | 13.9 |
| `ink-soft` | 10.1 | 9.0 |
| `pencil` | 5.6 | 5.0 |
| `redline` | 5.2 | 4.6 |
| `faint` | **3.1** | **2.7** |

`ink` on `mark` is 11.2.

- `pencil` is the lightest colour for any text someone needs to read.
- Use `faint` only for placeholders, decoration and text that's meant to recede, such as a struck-through done item. Never use it for information, including status messages like "Saving…".
- `redline` on `redline-soft` is 4.3:1, so error boxes stay at `text-sm` with `font-medium` or heavier.
- `amber` is 3.9:1 on sheet. Check any semantic colour before using it as small text.

## Typography

**One variable font with a width axis.** The reference is [Archivo](https://fonts.google.com/specimen/Archivo) (weight 100–900, width 62–125). Headings are set slightly *expanded*, which gives them the look of a drafting title block. Any other font with a width axis works the same way.

| Role | Classes |
| --- | --- |
| Wordmark | `text-[15px] font-extrabold tracking-tight font-stretch-expanded` |
| Page title | `text-2xl font-bold leading-tight tracking-tight font-stretch-semi-expanded` |
| Section heading | `text-lg font-semibold font-stretch-semi-expanded` |
| Sub-heading | `text-sm font-semibold` |
| Body / UI | `text-sm` |
| Metadata, table headers, group labels | `text-xs text-pencil` |
| Badges and chips | `text-badge font-semibold` (11px) |
| Small context line (e.g. a parent's name) | `text-badge text-pencil font-stretch-semi-condensed` |
| Big numbers | `text-2xl` to `text-5xl font-bold tracking-tight font-stretch-semi-expanded` |

- Use tabular figures (`.num`) for every count, date column, amount and percentage, so digits line up.
- Group or parent items are `font-semibold`; leaf items are `font-medium`.
- Done or archived items are `text-faint line-through`.
- Inline links are `font-medium text-ink underline decoration-rule underline-offset-2 hover:decoration-ink`.
- Avoid one-off pixel sizes. If one is needed twice, make it a theme size.

## Shape, space and depth

**Radius.** Small, with one value per job:

| Token | Use |
| --- | --- |
| `rounded-sm` | Badges, chips, stat grids |
| `rounded-md` | Buttons (including small ones), inputs, selects, cards, menus, nav items. This is the default. |
| `rounded-lg` | Tables, list containers, popovers, empty states, field groups |
| `rounded-xl` | The main content sheet and board columns |
| `rounded-full` | Avatars and colour dots |

**Spacing.** A 4px scale. Page padding is `px-4 py-5` on phones and `md:px-8 md:py-7` from tablet up. Controls are `px-3 py-1.5`, cards are `p-3` with `space-y-2`, and drawer content is `px-6 py-5` with `space-y-6` between sections.

**Borders.** Hairline `rule` around containers and `rule-soft` between rows. A card rests on `rule-soft` and darkens to `rule` on hover.

**Elevation.** Things on the page are flat; only things that float get a shadow. Shadows are tinted with `ink` and have a negative spread, so they read as a soft lift rather than a box. Keep them as tokens:

| Token | Value | Use |
| --- | --- | --- |
| `shadow-menu` | `0 12px 32px -8px rgb(29 33 37 / 0.25)` | Dropdowns, search results, overflow menus |
| `shadow-lift` | `0 16px 32px -10px rgb(29 33 37 / 0.35)` | A dragged item, also tilted `rotate-[1.5deg]` like lifted paper |
| `shadow-showcase` | `0 20px 50px -20px rgb(29 33 37 / 0.3)` | Illustrations and marketing samples |
| `shadow-sheet` | `-12px 0 40px -12px rgb(29 33 37 / 0.25)` | Side drawers and mobile nav over the page |

The overlay behind a drawer or modal is `bg-ink/25`.

## Motion

Keep motion short and functional, and turn all of it off under `prefers-reduced-motion`.

| Animation | Spec | Use |
| --- | --- | --- |
| `drawer-in` | 180ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`, slides 24px in and fades | Drawers, mobile nav |
| `fade-in` | 160ms ease-out | Overlays |
| `mark-draw` | 700ms after a 450ms delay, `cubic-bezier(0.6, 0, 0.3, 1)` | One ambient flourish per product, e.g. a highlighter swiped across a line on the sign-in screen |
| Colour | `transition-colors` | Buttons, nav items, cards |

Don't add ambient motion anywhere else.

## Highlighter marks

The highlighter is the system's signature. Use it only as described here, never as general emphasis.

- **`.mark`**: a swipe behind a word, with uneven corners like a real marker stroke. For the active nav item, unread counts and a "today" marker.
- **`.mark-under`**: a slightly tilted swipe along the lower half of a word. For the active tab, together with a 2px `ink` underline.
- **`.mark-draw`**: the animated swipe, used once per product.

## Iconography

- Use **hand-made inline SVGs** on a 12×12 or 16×16 grid, with `stroke="currentColor"`, 1.3–1.6 stroke width and round caps and joins, so they take the colour of the text around them. Use an outline icon library with the same weight if you'd rather not draw them.
- Give every colour-coded category its own silhouette (principle 3). Use filled tiles for groups or containers and outlines for leaf items.
- Show progress as a mark: an empty circle for not started, half-filled for in progress, and filled with a check for done.
- Decorative icons get `aria-hidden="true"`, and icon-only buttons get an `aria-label`.
- A few glyphs can simply be typed: `⋯` for overflow, `×` to remove, `+` in "+ Add".
- Keep the brand mark within the palette (graphite, sheet and highlighter). If the brand needs its own colour, give it a token and a defined role rather than letting it slip into the UI.

## Components

Every project needs this core set. Reuse it before writing new markup.

### Buttons

Base: `inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors`, disabled at 50% opacity.

| Variant | Look | Use |
| --- | --- | --- |
| `primary` | `ink` fill, `sheet` text, `ink-soft` on hover | The one main action in a form or header |
| `secondary` | `sheet` with a `rule` border | Other actions next to a primary |
| `ghost` | `pencil` text, `paper-deep` background on hover | Toolbar actions, close, edit, overflow |
| `danger` | `redline` text, `redline-soft` background on hover | Delete, remove, revoke |

Danger buttons aren't filled red, and they ask before acting (see [Confirming](#confirming-destructive-actions)).

### Form controls

- **Input**: `sheet` background with a `rule` border, `ink` border on focus and a `faint` placeholder.
- **Select**: the same look with a custom chevron inset from the right edge, plus an optional icon slot on the left. When disabled it shows as plain text.
- **Date input**: saves on blur or Enter, never on every keystroke. Typing a year passes through invalid dates on the way.
- **Ghost field**: looks like text until hovered (`border-transparent bg-transparent hover:border-rule hover:bg-sheet`). Use it for inline titles, switchers and quick-add fields.
- **Focus**: every control shows `:focus-visible` as a 2px `ink` outline with a 2px offset. Inputs show an `ink` border instead.

### Badges and chips

- **Priority or severity**: the highest level is solid `redline`, the next is `redline-soft` with `redline` text, the normal level is `paper` with `pencil` text (and is hidden by default), and the lowest is `faint` text only.
- **Label chip**: a `paper` chip with a 6px dot in the label's colour.
- **Numeric chip**: outlined with `rule`, tabular figures, `text-badge font-semibold`.
- **Avatar**: 20, 24 or 32px. An empty assignee is a dashed `faint` circle.
- **Entity mark**: a logo, or a colour swatch centred in a fixed-size box, so rows line up either way.

### Card

A `sheet` card on a `paper` background, `rounded-md` with `border-rule-soft` and `p-3`. From top to bottom: an optional context line, then icon and title, chips, and a meta row with the owner avatar on the right. Group items get a 3px inset left edge in their category colour.

### Drawer

The detail view opens as a right-hand sheet (`max-w-2xl`) over a dimmed page, using `role="dialog" aria-modal="true"`. It has:

1. A sticky, blurred header with breadcrumbs, save state and actions.
2. The title as a large editable heading.
3. A `paper/60` field grid with a ~110px column of `pencil` labels.
4. The content sections.

Escape or a click on the backdrop closes it. Keep its open state in the URL (`?item=<id>`) so it can be linked to.

### Confirm dialog

A small modal on the drawer's overlay and motion. It has a one-sentence question, a `secondary` Cancel button and a `danger` action button whose label is the verb ("Remove", "Delete"). Prefer it to `window.confirm`, which can't match the system.

### Menus and popovers

A `sheet` surface, `rounded-md` with a `rule` border and `shadow-menu`. Rows are `px-4 py-2.5` and turn `paper` on hover. Menus close on Escape or a click outside, and use `role="menu"`, `role="menuitem"`, `aria-expanded` and `aria-haspopup`.

### Empty state

A dashed `faint/60` box, `rounded-lg px-6 py-12 text-center`, with a semi-expanded `font-semibold` title and one `pencil` sentence saying what will appear here and how to start.

### Feedback

- **Banner**: a full-width `paper` strip under the header in `text-sm`, with an inline link as the action.
- **Inline error**: `text-sm text-redline`, falling back to "Something went wrong".
- **Error box**: `role="alert" rounded-md bg-redline-soft px-3 py-2 text-sm text-redline`.
- **Save state**: `role="status"` `text-xs text-pencil` showing "Saving…" then "Saved".
- **Toasts**: avoid them. Show feedback where the change happened.

## Layout

### App shell

- **Desktop (`md` and up)**: a ~240px `paper` sidebar, and the main content as a `sheet` card inset 8px from the window edge (`md:my-2 md:mr-2 md:rounded-xl md:border md:border-rule`). This is the "sheet on a desk".
- **Sidebar**, top to bottom: logo, context switcher (a ghost select), search, primary nav, a scrollable list of the user's things, and the account row at the bottom.
- **Active nav item**: `font-semibold text-ink` with `.mark` behind the label, and no background fill.
- **Phone**: the sidebar becomes a ~256px drawer behind a hamburger button, and a slim top bar shows the current context.

### Page

A page has a header with its title, a status control and actions, then a tab row for views (`role="tablist"`). The active tab has a 2px `ink` underline and `.mark-under`. Filters sit on the right of the tab row. Keep the open view and filters in the URL or in per-user storage.

### Data views

- **Columns (board)**: `paper` columns, `rounded-xl`, `w-[min(18rem,100vw-3.5rem)]`, each headed by a mark, name and count, with an "Add" field under the last card.
- **Table**: a `rounded-lg` `sheet` container with `paper/50` group headers, sortable headers and optional columns. Stack it into a list on narrow screens.
- **Timeline**: a segmented zoom control with the active segment in `ink`. Shade weekends `paper/60`, draw today as a `mark` line with a "Today" mark, give late items a `redline` ring, and make the label column sticky.
- **Summary**: big semi-expanded numbers in a ruled grid, and a progress bar split by category.

### Auth screens

On `lg` and up, split the screen. On the left is a `paper` panel with the logo, a sample of the product drawn as a slightly rotated sheet (around −1.2°, with `shadow-showcase` and the `mark-draw` flourish), and a one-line promise. On the right is the form on `sheet`, `max-w-sm`. Smaller screens show only the form, with the logo above it.

**Project (Fernhill admin):**

- **Overview** (`/`): the summary grid (people, active this week, open invites, two-factor coverage), a status bar split by account status, "Needs you" (invites older than 7 days and people missing required two-factor) and recent activity.
- **Users** (`/users`): status tabs, search plus role and team filters, a sortable table that stacks into a list on phones. `?item=<id>` opens the user drawer, where fields save themselves. Inviting uses a modal with an explicit "Send invite", because it sends an email.
- **Teams** (`/teams`): team cards on paper with a colour edge, and a "+ Add team" quick-add field.
- **Audit log** (`/audit`): events grouped by day, a severity segmented control, search, and a print layout.
- **Settings** (`/settings`): workspace and security fields that save as you go, plus a confirmed reset of the sample data.
- **Sign in** (`/sign-in`): the split auth screen, with a drawing of the Users page and the one `mark-draw` flourish.
- **Sample UI** (`/ui/*`): living reference pages for this document. Foundations (tokens, type, marks, icons), Components (the core set), Forms (explicit save, quick add, edit in place), Board (drag and drop) and Timeline. Work items there use their own progress marks: not started (empty circle, `cat-gray`), in progress (half, `cat-blue`), in review (three-quarters, `cat-violet`) and done (filled with a check, `cat-green`).

## Interaction patterns

- **Saving**: fields save on change, or on blur for text and dates. Long text is shown rendered and becomes an editor on click. Leaving with unsaved changes asks first.
- **Quick add**: type and press Enter. Parse shorthand (`@name`, "tomorrow") into fields, and show what was parsed with a × to undo it.
- **Drag and drop**: lift the dragged item (`shadow-lift` and a slight tilt) and hold its place with a placeholder. On touch screens, always offer a non-drag alternative, such as a "Move to" select.
- **URL state**: open details, views and tabs live in the URL, so Back works and anything on screen can be linked to.
- **Realtime**: other people's changes update in place, with no reload and no toast.

### Confirming destructive actions

Ask before anything that's hard to undo, and don't ask for anything that's easy to undo. The question names the thing and says what will happen: *"Remove Sam? Their items become unassigned."*

## Responsive and touch

- Breakpoints: `sm` (640px) shows secondary columns, `md` (768px) switches to the sidebar layout and wider padding, and `lg` (1024px) handles two-column layouts and split screens.
- **`tap` utility**: on coarse pointers, small controls get a larger invisible hit area (8px above and below, 4px to the sides) without changing how they look or lay out.
- Header actions that don't fit on a phone collapse into a `⋯` menu.
- Tab rows and wide tables scroll sideways with a hidden scrollbar. The page itself never scrolls sideways.
- Ship a web manifest with `theme_color` and `background_color` set to `paper`.

## Print

Make anything people might print print well:

- Landscape pages with 10mm margins, a `sheet` background, and `print-color-adjust: exact` so meaningful colours survive.
- Hide navigation, tabs, filters and drawers with `print:hidden`, and add a print-only line with the title, context and date printed.
- Scale wide charts to fit the page width.

## Accessibility

- Focus is always visible.
- Every icon-only control has an `aria-label`, and decorative SVGs are `aria-hidden`.
- Use the right roles: `tablist`/`tab` with `aria-selected`, `radiogroup`/`radio` for segmented controls, `dialog` with `aria-modal`, `menu`/`menuitem`, `alert` for errors and `status` for save state.
- Meaning never depends on colour alone.
- Text meets the [contrast rules](#contrast).
- All animation respects `prefers-reduced-motion`.

## Voice and copy

Plain, short and human, like a helpful teammate.

- **Sentence case** everywhere: "All projects", "Search items", "Verify your email".
- **Name things and say what happens**: "Make Dana the owner? You'll stay on as an admin."
- **Empty states say what will be there and how to start**: "Nothing here yet. Items you add will show up here."
- **Contractions and a light tone**: "You're all caught up", "Couldn't send it", "Sent. Check your inbox."
- **Typographic punctuation**: … for ongoing states ("Loading…"), and curly quotes around quoted input (“query”).
- No jargon, no exclamation marks and no blame. Errors say what went wrong, not what the user did wrong.

**Project (Fernhill admin):** *workspace* (the organisation), *people* or *users* (anyone who can sign in), *invite* (a pending user), *team* (a group of people), *owner* / *admin* / *member* / *viewer* (roles), *two-factor* (never "2FA" in the UI), *audit log* and *event*.

## Dark theme

The palette is light only. If a project needs a dark theme, redefine the same tokens under `@media (prefers-color-scheme: dark)` and a `[data-theme="dark"]` selector rather than adding `dark:` classes to components. Keep the material metaphor (paper darker than sheet, ink lightest), check every pair against the contrast rules again, and dim `mark` so it doesn't glare.

## Token sheet

Paste this into the global stylesheet (Tailwind CSS v4). Without Tailwind, the same custom properties work as plain CSS variables on `:root`.

```css
@import "tailwindcss";

@theme {
  --font-sans: "Archivo", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --text-badge: 11px;

  --color-paper: #eceee9;
  --color-paper-deep: #e1e4dd;
  --color-sheet: #fbfbf8;
  --color-ink: #1d2125;
  --color-ink-soft: #3a4046;
  --color-pencil: #5e666d;
  --color-faint: #8a9198;
  --color-rule: #d4d8d0;
  --color-rule-soft: #e6e9e3;
  --color-mark: #f3d63a;
  --color-mark-soft: #faeea6;
  --color-redline: #c23a22;
  --color-redline-soft: #f7e3dd;

  --shadow-menu: 0 12px 32px -8px rgb(29 33 37 / 0.25);
  --shadow-lift: 0 16px 32px -10px rgb(29 33 37 / 0.35);
  --shadow-showcase: 0 20px 50px -20px rgb(29 33 37 / 0.3);
  --shadow-sheet: -12px 0 40px -12px rgb(29 33 37 / 0.25);
}

/* Static so they're emitted even when only used from inline styles. */
@theme static {
  --color-cat-gray: #6b737a;
  --color-cat-blue: #2f6fb3;
  --color-cat-violet: #6a52b8;
  --color-cat-pink: #b0457c;
  --color-cat-red: #b8402c;
  --color-cat-amber: #a8740c;
  --color-cat-green: #2f8150;
  --color-cat-teal: #23797a;
}

body { @apply bg-paper text-ink antialiased; }
:focus-visible { @apply outline-2 outline-offset-2 outline-ink; }
::selection { background: var(--color-mark); color: var(--color-ink); }
.num { font-variant-numeric: tabular-nums; }

.mark {
  background-color: var(--color-mark);
  border-radius: 0.55em 0.2em 0.45em 0.25em / 0.3em 0.5em 0.25em 0.45em;
}
.mark-under {
  background-image: linear-gradient(176deg, transparent 52%, var(--color-mark) 54%, var(--color-mark) 88%, transparent 90%);
  background-repeat: no-repeat;
}
.mark-draw {
  background-image: linear-gradient(var(--color-mark), var(--color-mark));
  background-repeat: no-repeat;
  background-position: 0 60%;
  background-size: 100% 78%;
  border-radius: 0.2em 0.5em 0.3em 0.45em;
  animation: mark-draw 700ms 450ms cubic-bezier(0.6, 0, 0.3, 1) both;
}
@keyframes mark-draw { from { background-size: 0% 78%; } }

@keyframes drawer-in { from { transform: translateX(24px); opacity: 0; } }
@keyframes fade-in { from { opacity: 0; } }
.drawer-in { animation: drawer-in 180ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.fade-in { animation: fade-in 160ms ease-out; }

@media (prefers-reduced-motion: reduce) {
  .drawer-in, .fade-in, .mark-draw { animation: none; }
}

/* Bigger hit area on touch screens without changing layout. */
@utility tap {
  @media (pointer: coarse) {
    position: relative;
    &::after { content: ""; position: absolute; inset: -0.5rem -0.25rem; }
  }
}

@media print {
  body { background: var(--color-sheet); print-color-adjust: exact; }
}
```

Load the font with:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap" rel="stylesheet" />
```

## Adding to the system

- **New colour?** Add a token with a comment on its role. Don't use a framework's default palette (`gray-500`, `blue-600`) or raw hex values in components.
- **New shadow, size or radius?** Make it a token, or use an existing one.
- **New component?** Build it from tokens, and move it into the shared components file once a second screen needs it.
- **Before using `mark` or `redline`**, check it fits the principles.
- **Checklist for a new screen**: a page title, standard padding, a `sheet` surface with `rule` borders, an empty state, an error state, a loading state, URL state for anything worth linking to, phone layout, keyboard focus and contrast.
