import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/translations';

export interface Article {
	slug: string;
	/** Language the text is written in: may differ from the page when a translation is missing. */
	lang: Locale;
	entry: CollectionEntry<'blog'>;
}

// VERCEL_ENV is set by Vercel at build time; the library pages are prerendered
const showDrafts = import.meta.env.DEV || process.env.VERCEL_ENV === 'preview';

const isVisible = ({ data }: { data: { draft: boolean } }) => showDrafts || !data.draft;

const newestFirst = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
	b.data.date.getTime() - a.data.date.getTime();

/** One article per slug, in the requested language when available, newest first. */
export const getArticles = async (locale: Locale): Promise<Article[]> => {
	const bySlug = new Map<string, Article>();
	for (const entry of await getCollection('blog', isVisible)) {
		const [lang, slug] = entry.id.split('/') as [Locale, string];
		if (lang === locale || !bySlug.has(slug)) bySlug.set(slug, { slug, lang, entry });
	}
	return [...bySlug.values()].sort((a, b) => newestFirst(a.entry, b.entry));
};

export const getLinks = async () => (await getCollection('links', isVisible)).sort(newestFirst);

export const libraryPath = (locale: Locale) => (locale === 'it' ? '/library' : '/en/library');

export const formatDate = (date: Date, locale: Locale) =>
	date.toLocaleDateString(locale === 'it' ? 'it-IT' : 'en-GB', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		timeZone: 'UTC'
	});
