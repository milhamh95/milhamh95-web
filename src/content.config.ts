import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      category: z.enum(["dev-notes", "off-topic"]),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      explainer: z.boolean().default(false),
      heroImage: image().optional(),
    }),
});

export const collections = { blog };
