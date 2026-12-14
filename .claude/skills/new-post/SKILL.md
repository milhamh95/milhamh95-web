---
name: new-post
description: Start a new blog post from a term or short description, with an outline and a short draft. Use when asked to create, start or draft a post for this site.
---

# New post

The input is a term or a short description. The output is a draft post the author will rewrite.

1. Pick the category: `dev-notes` for tech, `life-log` for everything else. Ask only if it could
   honestly be either. Ask for the topic if none was given.
2. Create `src/content/blog/<slug>/index.md`, with a short kebab-case slug. Use `.mdx` only if
   the post needs a component such as an embed or a diagram. Never overwrite an existing post.
3. Frontmatter:

   ```yaml
   ---
   title: "..."
   description: "..." # one sentence
   pubDate: YYYY-MM-DD # today
   category: "dev-notes"
   tags: ["..."] # one to three, reusing existing tags where they fit
   draft: true
   ---
   ```

4. Write the body in English:
   - A two or three sentence introduction, then three to five `##` headings.
   - A short paragraph or a few bullets under each, 150 to 300 words in total.
   - Plain, direct sentences in the first person. No filler or sales language.
5. Do not invent the author's experiences, opinions, numbers or quotes. Where the post needs one,
   write a marker such as `[TODO: what happened when you tried it]`. Check technical claims and
   code, and mark anything unverified with a TODO.
6. Run the build to validate the frontmatter.
7. Reply with the file path, the preview URL (`http://localhost:4321/blog/<slug>`) and the TODOs.

Keep `draft: true` until the author asks to publish. Do not add a `heroImage` unless given an
image (a cover is generated), and do not touch `src/data/featured.json`.
