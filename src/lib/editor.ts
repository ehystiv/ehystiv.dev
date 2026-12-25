// Articles read from and written to the repository through the GitHub API, for the editor of
// /terminal. Call these functions only after the session check (isOwner).
import { dump, load } from 'js-yaml';
import { Marked } from 'marked';
import type { z } from 'astro/zod';
import type { Locale } from '../i18n/translations';
import { articleSchema } from './article';

const FOLDER = 'https://api.github.com/repos/ehystiv/ehystiv.dev/contents/src/content/blog';
const BRANCH = 'main';
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Fine-grained token with write access to the contents of this repository only. */
const token = import.meta.env.GITHUB_EDITOR_TOKEN as string | undefined;

export const editorConfigured = Boolean(token);

export type EditorError =
	'unauthorized' | 'unconfigured' | 'invalid' | 'image' | 'conflict' | 'forbidden' | 'failed';

export type ArticleData = z.infer<typeof articleSchema>;

export interface ArticleFile {
	lang: Locale;
	slug: string;
	data: ArticleData;
	body: string;
	/** Version of the file: GitHub refuses to overwrite a newer one */
	sha: string;
}

export const isSlug = (slug: string) => SLUG.test(slug);

export const editorPath = (locale: Locale, article?: { lang: Locale; slug: string }) =>
	`${locale === 'it' ? '' : '/en'}/terminal/editor${article ? `?${new URLSearchParams({ lang: article.lang, slug: article.slug })}` : ''}`;

const request = (path: string, init: RequestInit = {}) =>
	fetch(`${FOLDER}/${path}`, {
		...init,
		headers: {
			'User-Agent': 'ehystiv.dev',
			'X-GitHub-Api-Version': '2022-11-28',
			Accept: 'application/vnd.github+json',
			Authorization: `Bearer ${token}`
		},
		signal: AbortSignal.timeout(8000)
	});

const parse = (source: string) => {
	const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source);
	if (!match) throw new Error('front matter not found');
	return {
		data: articleSchema.parse(load(match[1])),
		body: source.slice(match[0].length).trim()
	};
};

const serialize = ({ title, description, date, tags, draft }: ArticleData, body: string) => {
	const yaml = (fields: object) => dump(fields, { lineWidth: -1, flowLevel: 1 });
	return [
		'---\n',
		yaml({ title, description }),
		// By hand: dump() would add the time
		`date: ${date.toISOString().slice(0, 10)}\n`,
		yaml({ tags, draft }),
		`---\n\n${body.trim()}\n`
	].join('');
};

/** One article; null when the file doesn't exist. Throws when it can't be read. */
export const readArticle = async (lang: Locale, slug: string): Promise<ArticleFile | null> => {
	const response = await request(`${lang}/${slug}.md?ref=${BRANCH}`);
	if (response.status === 404) return null;
	if (!response.ok) throw new Error(`${lang}/${slug}: ${response.status}`);
	const { content, sha } = (await response.json()) as { content: string; sha: string };
	return { lang, slug, sha, ...parse(Buffer.from(content, 'base64').toString('utf8')) };
};

const listFolder = async (lang: Locale): Promise<ArticleFile[]> => {
	const response = await request(`${lang}?ref=${BRANCH}`);
	// Git has no empty folders: without articles in this language it doesn't exist
	if (response.status === 404) return [];
	if (!response.ok) throw new Error(`${lang}: ${response.status}`);
	const slugs = ((await response.json()) as { name: string }[])
		.filter(({ name }) => name.endsWith('.md'))
		.map(({ name }) => name.slice(0, -3))
		.filter(isSlug);
	const files = await Promise.all(slugs.map((slug) => readArticle(lang, slug)));
	return files.filter((file) => file !== null);
};

/** Articles grouped by slug, newest first; null when GitHub can't be read. */
export const listArticles = async (): Promise<Partial<Record<Locale, ArticleFile>>[] | null> => {
	try {
		const bySlug = new Map<string, Partial<Record<Locale, ArticleFile>>>();
		for (const file of (await Promise.all([listFolder('it'), listFolder('en')])).flat()) {
			bySlug.set(file.slug, { ...bySlug.get(file.slug), [file.lang]: file });
		}
		const time = ({ it, en }: Partial<Record<Locale, ArticleFile>>) =>
			(it ?? en)?.data.date.getTime() ?? 0;
		return [...bySlug.values()].sort((a, b) => time(b) - time(a));
	} catch (error) {
		console.error('Error listing the articles on GitHub:', error);
		return null;
	}
};

/** Astro looks for these images among the source files, and the build stops when they are missing. */
const hasRelativeImage = (body: string) => {
	let found = false;
	const marked = new Marked();
	marked.walkTokens(marked.lexer(body), (token) => {
		if (token.type === 'image' && !/^(\/|[a-z][a-z\d+.-]*:)/i.test(token.href)) found = true;
	});
	return found;
};

/** Commits one article to the main branch, which starts a deploy. */
export const saveArticle = async (
	form: FormData
): Promise<{ sha: string } | { error: EditorError }> => {
	if (!token) return { error: 'unconfigured' };

	const text = (name: string) => String(form.get(name) ?? '').trim();
	const lang = text('lang');
	const slug = text('slug');
	const sha = text('sha');
	// Forms are sent with CRLF line endings
	const body = text('body').replace(/\r\n?/g, '\n');
	const fields = articleSchema.safeParse({
		title: text('title'),
		description: text('description'),
		date: text('date') || undefined,
		tags: text('tags')
			.split(',')
			.map((tag) => tag.trim())
			.filter(Boolean),
		draft: text('draft') !== 'false'
	});
	if (
		(lang !== 'it' && lang !== 'en') ||
		!isSlug(slug) ||
		!fields.success ||
		!fields.data.title ||
		!fields.data.description
	) {
		return { error: 'invalid' };
	}
	if (hasRelativeImage(body)) return { error: 'image' };

	try {
		const source = serialize(fields.data, body);
		parse(source);
		const response = await request(`${lang}/${slug}.md`, {
			method: 'PUT',
			body: JSON.stringify({
				message: `Blog: ${fields.data.title} (${lang}${fields.data.draft ? ', bozza' : ''})`,
				content: Buffer.from(source).toString('base64'),
				branch: BRANCH,
				...(sha && { sha })
			})
		});
		if (response.ok) {
			return { sha: ((await response.json()) as { content: { sha: string } }).content.sha };
		}
		console.error('Error saving an article on GitHub:', response.status, await response.text());
		// 409: the file has changed. 422: it exists and no version was sent
		if (response.status === 409 || response.status === 422) return { error: 'conflict' };
		// GitHub also answers 404 when the token can't see or write the repository
		if ([401, 403, 404].includes(response.status)) return { error: 'forbidden' };
	} catch (error) {
		console.error('Error saving an article on GitHub:', error);
	}
	return { error: 'failed' };
};
