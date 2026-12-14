import type { APIRoute } from "astro";
import { getImage } from "astro:assets";
import { getPatternUrl } from "../lib/covers";
import { getPublishedPosts } from "../lib/posts";

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();
  const index = await Promise.all(posts.map(async (post) => ({
    slug: post.id,
    image: post.data.heroImage
      ? (await getImage({ src: post.data.heroImage, width: 320, height: 180 })).src
      : getPatternUrl(post),
    title: post.data.title,
    description: post.data.description,
    pubDate: post.data.pubDate,
    category: post.data.category,
    tags: post.data.tags,
  })));

  return new Response(JSON.stringify(index), {
    headers: { "Content-Type": "application/json" },
  });
};
