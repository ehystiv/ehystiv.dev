import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { linkCategoryIds } from './data/library';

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

/** Saved links: one entry per link in src/content/links/links.yaml. */
const links = defineCollection({
	loader: file('src/content/links/links.yaml'),
	schema: z.object({
		title: z.string(),
		url: z.url({ protocol: /^https?$/ }),
		category: z.enum(linkCategoryIds),
		date: z.coerce.date(),
		note: z.object({ it: z.string(), en: z.string() }).optional(),
		draft
	})
});

export const collections = { blog, links };
