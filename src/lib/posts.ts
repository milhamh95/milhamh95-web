import { getCollection, type CollectionEntry } from "astro:content";

export async function getPublishedPosts(): Promise<CollectionEntry<"blog">[]> {
  const posts = await getCollection("blog", ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
}

export const CATEGORY_LABELS = { "dev-notes": "Dev Notes", "off-topic": "Off Topics" } as const;

const WORDS_PER_MINUTE = 200;

export function getReadingTime(post: CollectionEntry<"blog">): string {
  const words = post.body?.trim().split(/\s+/).filter(Boolean).length ?? 0;
  const minutes = Math.max(1, Math.round(words / WORDS_PER_MINUTE));
  return `${minutes} min read`;
}
