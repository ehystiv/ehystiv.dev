import type { Locale } from '../i18n/translations';

/**
 * Categories of the saved links (src/content/links/links.yaml).
 * Order matters: each category gets its own shelves in the 3D library, in this order.
 */
export const linkCategories = [
	{ id: 'dev', label: { it: 'Sviluppo', en: 'Development' } },
	{ id: 'design', label: { it: 'Design', en: 'Design' } },
	{ id: 'reading', label: { it: 'Letture', en: 'Reading' } }
] as const satisfies readonly { id: string; label: Record<Locale, string> }[];

export type LinkCategoryId = (typeof linkCategories)[number]['id'];

export const linkCategoryIds = linkCategories.map((category) => category.id) as [
	LinkCategoryId,
	...LinkCategoryId[]
];
