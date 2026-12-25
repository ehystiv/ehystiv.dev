import { z } from 'astro/zod';

/** Front matter of an article. The editor checks it before saving: an invalid file breaks the build. */
export const articleSchema = z.object({
	title: z.string(),
	description: z.string(),
	date: z.coerce.date(),
	tags: z.array(z.string()).default([]),
	// Drafts are visible in dev and on Vercel previews, never in production (src/lib/library.ts)
	draft: z.boolean().default(false)
});
