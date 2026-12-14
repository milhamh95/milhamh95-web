import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";
import { renderPattern } from "../../lib/covers";

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getCollection("blog", ({ data }) => !data.draft || import.meta.env.DEV);
  return posts.filter((post) => !post.data.heroImage).map((post) => ({ params: { slug: post.id }, props: { post } }));
};

export const GET: APIRoute<{ post: CollectionEntry<"blog"> }> = ({ props: { post } }) =>
  new Response(renderPattern(post.id, post.data.category), { headers: { "Content-Type": "image/svg+xml" } });
