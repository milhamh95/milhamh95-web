# Design system

Reference: [plan.md](./plan.md) for the full project plan.

## Colors

[Catppuccin](https://catppuccin.com/palette/) — Latte for light mode, Mocha for dark mode. Same color
names in both; only the hex values change. One exception for readability: in light mode, `text` is
Mocha `base` (`#1e1e2e`) and `subtext1` is Mocha `surface1` (`#45475a`), darker than Latte; in dark mode, `text` is Latte `mantle` (`#e6e9ef`), whiter than Mocha. Defined as
CSS custom properties in
[src/styles/global.css](./src/styles/global.css), mapped to Tailwind utilities via `@theme`
(e.g. `bg-base`, `text-mauve`, `border-surface0`).

Roles:
- `base` / `mantle` / `crust` — page background, darkest at `crust`
- `text` — headings and anything people read: post body, summaries, descriptions
- `subtext1` — secondary text: dates, nav, footer, labels. Don't use `subtext0` or `overlay*` for
  text: they are too faint in Latte
- `overlay2` / `overlay1` / `overlay0` — borders, dividers, disabled states
- `surface2` / `surface1` / `surface0` — cards, hover backgrounds
- `accent` (alias for `mauve`) — links, buttons, active nav item, tags. Change once in
  `global.css` to re-skin the whole site.
- `blue-strong` — filled buttons and badges with `base`/`crust` text on top
- Never rely on color alone: pair it with a label, underline or border style
- Callouts: info blue, success teal, warning yellow, danger red, each with its own icon and tint
  strength; warning has a dashed border and danger a dotted one, as in diagrams
- Other named colors (`red`, `green`, `peach`, `blue`, etc.) — available for one-off use
  (e.g. a warning callout), not the primary accent.

Dark mode: toggled by a `.dark` class on `<html>`. Defaults to the OS preference, overridden
and persisted via `localStorage` (see `src/components/ThemeToggle.astro` and the inline
script in `src/layouts/Layout.astro`). No flash on load.

## Typography

Fonts: [Atkinson Hyperlegible Next](https://fontsource.org/fonts/atkinson-hyperlegible-next) for text
and [JetBrains Mono](https://fontsource.org/fonts/jetbrains-mono) for code, both self-hosted via
`@fontsource-variable/*`. No Google Fonts network call.

Sizes (16px base, nothing below 14px):

- Post body / About: `prose prose-lg` (18px on all screens)
- Post title `text-4xl`, page titles `text-3xl`, post list titles + logo `text-xl`
- Summaries, nav links, footer: no size class (inherits 16px). Never write `text-base` — it
  compiles to the Catppuccin `base` color (the page background), not 16px, and hides the text
- Dates, tag pills: `text-sm` (smallest size on the site)

Text is left-aligned everywhere. Don't justify it: uneven word gaps make it harder to read.
Home headline is `text-4xl sm:text-5xl`; dates in lists and section labels use `font-mono`.

## Layout

A calm notebook: one `max-w-3xl` column, generous spacing, minimal chrome.

- **Header**: a floating pill (`bg-base`, `surface0` border;
  `mantle` would push light-mode mauve below 4.5:1) stuck to the top. The footer has a
  top border, copyright, a Tags link and social links.
- **Back to top**: a round button in the bottom right corner, shown after scrolling one screen.
- **Decoration**: a band of halftone dots (`.edge-dots`) runs along the top and bottom of every
  page. It carries no information and never sits behind body text. On every page, hexagon clusters alternate right and left down the margins
  (`.hex-bg`), from 64rem wide. Home also has a three-colour bar under
  the headline, and a square and rule on each section heading. Decoration never sits behind text.
- **Home**: avatar, headline, intro with highlighted links, featured posts, then the
  five latest posts. The featured row (cards with a 16:9 cover above the title; beside it on mobile) shows the three posts listed in
  `src/data/featured.json`, in that order, and those posts are left out of the latest five.
- **Post lists** (home, blog, category, tag, search): compact rows grouped by year, with a 160px
  16:9 cover thumbnail on the left (hidden on phones). Title and date on one line, then description, then category, reading time and tags.
- **Post page**: title, one line of meta, tags, cover (always 16:9, full width, cropped from the center;
  use 1920×1080 sources for `heroImage`; posts without one get an SVG pattern generated from
  the slug in `src/lib/covers.ts`, straight-edged styles for Dev Notes, curves and
  stars for Life Log), body. Same 46rem text width as other pages. The table of contents sits in the
  right margin from `xl` (1280px) up, where it doesn't push the text off center.

## Color blindness

- Category is a shape plus a label plus a color: blue square for Dev Notes, peach triangle for Off
  Topics. Blue and peach stay apart in the common types of color blindness; red and green don't.
- Highlighted words (`.mark`) keep `text` as their color; the tint is decoration and the
  underline says they are links.
- Latte blue and mauve look alike to many color-blind readers, so never let those two carry a
  difference on their own.

## Motion

Small and optional: `.rise` fades home sections in, featured cards lift on hover. Everything
moving is off under `prefers-reduced-motion`.

## Code blocks

Always Catppuccin **Mocha**, in both light and dark site mode, via Shiki
(`shikiConfig.theme: 'catppuccin-mocha'` in `astro.config.mjs`, added in Phase 3 alongside
the post page).

## Diagrams

Mermaid fences are rendered at build time by Pele and follow the theme. Nodes are blue by
default. Tag one with `:::done` (green, thick border), `:::warning` (yellow, dashed) or
`:::error` (maroon, dotted), e.g. `C[Publish]:::done`. Keep the border styles: they carry the
meaning for color-blind readers, and the label should too. Don't use `classDef` with hex
values: it doesn't change with the theme.

## Components

- `Layout.astro` — page shell: `<head>`, font/CSS imports, no-flash theme script
- `ThemeToggle.astro` — dark/light toggle button
- (Phase 2+) `Header`, `Footer`, post list item, tag pill — copy structure from
  `reference/astrowind/src/components/` (Tailwind classes), adapt colors to the tokens above
