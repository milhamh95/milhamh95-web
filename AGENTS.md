# AGENTS.md

Personal blog. Astro (static output) + Tailwind + Markdown/MDX, deployed to Cloudflare Workers.
Read [DESIGN.md](./DESIGN.md) before touching any styling. [plan.md](./plan.md) is the original
project plan; where it disagrees with this file or the code, they win.

## Commands

- `bun run dev` — local dev server
- `bun run build` — production build to `./dist/` (run this before considering a change done)
- `bun run preview` — preview the production build
- `bun run perf` — build, then fail if any page is over the size budget in `scripts/perf-budget.mjs`

If `bun` is not on the shell's PATH, use `node_modules/.bin/astro dev` / `build`. After changing
the content schema the dev server can serve stale data: stop it, delete `.astro/data-store.json`,
and start it again.

## Posts

- `src/content/blog/<slug>/index.md(x)` — one post per folder, images live alongside it. The
  folder name is the URL. Frontmatter is enforced by `src/content.config.ts`.
- Required: `title`, `description`, `pubDate`, `category` (`dev-notes` for tech, `life-log` for
  everything else). Optional: `tags`, `draft`, `updatedDate`, `heroImage`.
- Without a `heroImage`, `src/lib/covers.ts` generates an SVG cover from the slug. Renaming the
  folder, changing the category or editing the patterns changes the cover.
- Embeds, in `.mdx` only: `<Tweet url>`, `<InstagramPost url>`, `<FacebookPost url>`. Their
  scripts load lazily (`src/lib/embeds.ts`).
- `src/content/blog/kitchen-sink/` is a draft showing every element; add new ones there.
- Drafts (`draft: true`): visible by direct URL and on the `/drafts` page in dev only.
  `getPublishedPosts()` always filters them out, and neither is built for production.

- To start a post from a topic, use the `new-post` skill (`.claude/skills/new-post/`).

## Structure

- `src/data/featured.json` — the home page's featured posts: three post folder names, in display
  order. Edit this file to change them, or use the dev-only `/featured` page, which saves through
  `src/dev/featured-editor.mjs`. Fewer than three published posts hides the section.
- `src/lib/posts.ts` — shared helpers (`getPublishedPosts`, `getFeaturedPosts`, `formatDate`).
  Use these instead of calling `getCollection("blog")` directly, so drafts and sort order stay
  consistent.
- Menu links are in `src/components/Header.astro`; the Tags and social links are in
  `Footer.astro`, with social URLs in `src/lib/social.ts`.
- Page decoration (halftone bands, hexagon margins) is in `src/styles/global.css`, with the
  image in `public/accents/`.
- `src/pages/open-graph/[...slug].ts` — generates the per-post share image; nothing to wire up.
- `reference/astrowind/` is a gitignored, MIT-licensed template that component markup was adapted
  from. Reference only, never import from it.

## Animation

Use the first of these that does the job:

1. Static markup or a Mermaid diagram
2. CSS transitions and animations
3. Vanilla JavaScript in an `.astro` component
4. React + framer motion (`@astrojs/react`, `client:visible`), only for complicated cases such as
   several sequenced pieces in flight at once

`KafkaPartitionKey.astro` (vanilla) and `KafkaPartitionKeyMotion.tsx` (framer motion) show the
same diagram both ways. In vanilla code, cancel timers and intervals on reset. Respect
`prefers-reduced-motion`.

## Conventions

- Color via the Catppuccin tokens in `src/styles/global.css` (`bg-base`, `text-accent`, etc.),
  never raw hex or Tailwind's default palette (`gray-500`, `blue-600`, ...). The generated
  covers in `covers.ts` are the exception: they are standalone SVG files.
- Dark mode is the `.dark` class on `<html>`, not Tailwind's `dark:` media-query variant —
  colors already swap via CSS variables, so most components need no `dark:` prefix at all.
- No unnecessary comments. Comment only what the code can't say by itself.

## Updating packages

Every 3 months. Last done: December 2026. Dependencies are pinned to exact versions, and
`bun.lock` is committed. If `bun` is not installed, use `npx bun@latest`.

1. `bun outdated` for newer versions, `bun audit` for known security issues.
2. Write the new exact versions in `package.json`, then `bun install`. Read the release notes for
   major versions.
3. `bun audit fix` for vulnerable packages that other packages pull in. Report what remains.
4. If a package needs a newer Node, raise `engines.node` to match.
5. Run `bun run perf`, then run the app and check the pages, search, theme toggle, mobile menu
   and code copy. The React animation is only in the kitchen-sink draft, so check it there.
6. Update "Last done" above.

Between updates, run `bun audit` monthly and don't wait to fix a high or critical issue in a
package the site uses.

## Publishing

Commit or push only when asked. When asked to push to `main`:

1. Run `bun run perf`.
2. Check that no unfinished post is missing `draft: true`, and that every name in
   `featured.json` is a published post.
3. Commit, leaving out `.claude/` except `.claude/skills/`, then push the current branch and fast-forward `main` to it.
   If `main` has moved on, stop and say so.

## Don't

- Don't wire up analytics, comments or a second language — deferred. Search is limited to the
  existing title search (`PostSearch.astro`).
- Don't use React for layout, content or static UI — those stay plain `.astro` components.
- Don't use `text-base` for 16px. The Catppuccin `base` token turns it into the background
  color, so text vanishes. 16px is the default — just omit the size class.
