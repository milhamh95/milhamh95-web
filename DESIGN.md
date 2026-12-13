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

Paragraphs in `.prose` (post body, About) are justified with `hyphens: auto`, set in
`global.css` — no per-page class needed.

## Layout

Header and footer sit on `bg-mantle` (one shade darker than the `base` page, in both
flavors) plus a `surface0` border, so they read as separate without a loud color.

Reading-focused, single-column. Content is capped at a comfortable line length
(`max-w-2xl`/`max-w-3xl`), generous vertical spacing, minimal chrome.

Blog post lists use the Astrowind "List" layout: image on the left (when a post has
`heroImage`), title/date/summary on the right. Falls back to text-only cleanly when there's
no image — do not use a grid/card layout, which leaves empty space for image-less posts.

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
