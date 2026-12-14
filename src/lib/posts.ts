import { getCollection, type CollectionEntry } from "astro:content";
import featuredIds from "../data/featured.json";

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

export const FEATURED_COUNT = 3;

/** The posts listed in src/data/featured.json, in that order; none until all are filled. */
export async function getFeaturedPosts(): Promise<CollectionEntry<"blog">[]> {
  const posts = await getPublishedPosts();
  const chosen = featuredIds.flatMap((id) => {
    const post = posts.find((candidate) => candidate.id === id);
    if (!post) console.warn(`[featured] no published post "${id}"`);
    return post ? [post] : [];
  });
  return chosen.length === FEATURED_COUNT ? chosen : [];
}

export const CATEGORY_LABELS = { "dev-notes": "Dev Notes", "life-log": "Life Log" } as const;

const WORDS_PER_MINUTE = 200;

export function getReadingTime(post: CollectionEntry<"blog">): string {
  const words = post.body?.trim().split(/\s+/).filter(Boolean).length ?? 0;
  const minutes = Math.max(1, Math.round(words / WORDS_PER_MINUTE));
  return `${minutes} min read`;
}
