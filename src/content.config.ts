import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Drafts are visible in dev and on Vercel previews, never in production (src/lib/library.ts)
const draft = z.boolean().default(false);

/** Articles: src/content/blog/{locale}/{slug}.md, same slug for the two translations. */
const blog = defineCollection({
	loader: glob({ pattern: '{it,en}/*.md', base: './src/content/blog' }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		date: z.coerce.date(),
		tags: z.array(z.string()).default([]),
		draft
	})
});

export const collections = { blog };
