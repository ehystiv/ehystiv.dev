import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { articleSchema } from './lib/article';

/** Articles: src/content/blog/{locale}/{slug}.md, same slug for the two translations. */
const blog = defineCollection({
	loader: glob({ pattern: '{it,en}/*.md', base: './src/content/blog' }),
	schema: articleSchema
});

export const collections = { blog };
