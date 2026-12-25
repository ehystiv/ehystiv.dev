// Articles read from and written to the repository through the GitHub API, for the editor of
// /terminal. Call these functions only after the session check (isOwner).
import { createHash } from 'node:crypto';
import { dump, load } from 'js-yaml';
import { Marked } from 'marked';
import type { z } from 'astro/zod';
import type { Locale } from '../i18n/translations';
import { articleSchema } from './article';

const API = 'https://api.github.com/repos/ehystiv/ehystiv.dev';
const FOLDER = 'src/content/blog';
const BRANCH = 'main';
/** Public address of the images: files of `public/`, already resized by the browser */
const IMAGE_PATH = /^\/blog\/[a-z0-9-]+\.(jpg|png|webp)$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Fine-grained token with write access to the contents of this repository only. */
const token = import.meta.env.GITHUB_EDITOR_TOKEN as string | undefined;

export const editorConfigured = Boolean(token);

export type EditorError =
	| 'unauthorized'
	| 'unconfigured'
	| 'invalid'
	| 'image'
	| 'upload'
	| 'conflict'
	| 'forbidden'
	| 'failed';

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
	fetch(`${API}/${path}`, {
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
	const response = await request(`contents/${FOLDER}/${lang}/${slug}.md?ref=${BRANCH}`);
	if (response.status === 404) return null;
	if (!response.ok) throw new Error(`${lang}/${slug}: ${response.status}`);
	const { content, sha } = (await response.json()) as { content: string; sha: string };
	return { lang, slug, sha, ...parse(Buffer.from(content, 'base64').toString('utf8')) };
};

const listFolder = async (lang: Locale): Promise<ArticleFile[]> => {
	const response = await request(`contents/${FOLDER}/${lang}?ref=${BRANCH}`);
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

class GitHubError extends Error {
	constructor(
		readonly status: number,
		message: string
	) {
		super(`${status} ${message}`);
	}
}

const send = async <T>(path: string, body?: object, method = body ? 'POST' : 'GET') => {
	const response = await request(path, { method, ...(body && { body: JSON.stringify(body) }) });
	if (!response.ok) throw new GitHubError(response.status, `${path}: ${await response.text()}`);
	return (await response.json()) as T;
};

const toError = (error: unknown): EditorError => {
	console.error('Error writing to GitHub:', error);
	// GitHub also answers 404 when the token can't see or write the repository
	return error instanceof GitHubError && [401, 403, 404].includes(error.status)
		? 'forbidden'
		: 'failed';
};

/** Looks at the content: the declared type of an upload can't be trusted. */
const imageExtension = (bytes: Buffer) => {
	if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
	if (bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'png';
	if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') {
		return 'webp';
	}
	return null;
};

/** Stores an image on GitHub without a commit: saveArticle() adds it to the one of the article. */
export const uploadImage = async (
	form: FormData
): Promise<{ path: string; sha: string } | { error: EditorError }> => {
	if (!token) return { error: 'unconfigured' };
	const file = form.get('image');
	if (!(file instanceof File)) return { error: 'upload' };
	const bytes = Buffer.from(await file.arrayBuffer());
	const extension = imageExtension(bytes);
	if (!extension) return { error: 'upload' };
	try {
		const { sha } = await send<{ sha: string }>('git/blobs', {
			content: bytes.toString('base64'),
			encoding: 'base64'
		});
		const name = isSlug(String(form.get('name'))) ? form.get('name') : 'img';
		return { path: `/blog/${name}-${sha.slice(0, 8)}.${extension}`, sha };
	} catch (error) {
		return { error: toError(error) };
	}
};

/** The uploaded images still used in the text, as entries of the Git tree. */
const usedImages = (json: string, body: string): TreeEntry[] => {
	const images: unknown = JSON.parse(json || '[]');
	if (!Array.isArray(images)) throw new Error('unexpected list of images');
	return (images as { path: unknown; sha: unknown }[])
		.map(({ path, sha }) => ({ path: String(path), sha: String(sha) }))
		.filter(
			({ path, sha }) => IMAGE_PATH.test(path) && /^[0-9a-f]{40}$/.test(sha) && body.includes(path)
		)
		.map(({ path, sha }) => ({ path: `public${path}`, mode: '100644', type: 'blob', sha }));
};

/** Entry of a Git tree: `content` or `sha` writes the file, a null `sha` deletes it. */
interface TreeEntry {
	path: string;
	mode: string;
	type: string;
	content?: string;
	sha?: string | null;
}

const getHead = async () =>
	(await send<{ object: { sha: string } }>(`git/ref/heads/${BRANCH}`)).object.sha;

const readFile = async (path: string, ref: string) => {
	const response = await request(`contents/${path}?ref=${ref}`);
	if (response.status === 404) return null;
	if (!response.ok) throw new GitHubError(response.status, path);
	const { content, sha } = (await response.json()) as { content: string; sha: string };
	return { sha, source: Buffer.from(content, 'base64').toString('utf8') };
};

/** Commits the changes on top of `head`, which starts a deploy. */
const commit = async (head: string, message: string, entries: TreeEntry[]) => {
	const { tree: base } = await send<{ tree: { sha: string } }>(`git/commits/${head}`);
	const tree = await send<{ sha: string }>('git/trees', { base_tree: base.sha, tree: entries });
	const { sha } = await send<{ sha: string }>('git/commits', {
		message,
		tree: tree.sha,
		parents: [head]
	});
	// Without `force` GitHub refuses it if the branch has moved in the meantime
	await send(`git/refs/heads/${BRANCH}`, { sha }, 'PATCH');
};

const imagesIn = (source: string) =>
	new Set(source.match(/\/blog\/[a-z0-9-]+\.(?:jpg|png|webp)/g) ?? []);

/** Deletes the images that an article no longer has, unless another article shows them. */
const unusedImages = async (
	head: string,
	article: { lang: Locale; slug: string },
	before: string,
	after = ''
): Promise<TreeEntry[]> => {
	const kept = imagesIn(after);
	const removed = [...imagesIn(before)].filter((path) => !kept.has(path));
	if (removed.length === 0) return [];

	const response = await request(`contents/public/blog?ref=${head}`);
	if (response.status === 404) return [];
	if (!response.ok) throw new GitHubError(response.status, 'public/blog');
	// GitHub refuses to delete a file that doesn't exist
	const files = new Set(((await response.json()) as { name: string }[]).map(({ name }) => name));

	const articles = (await Promise.all([listFolder('it'), listFolder('en')])).flat();
	const used = articles
		.filter(({ lang, slug }) => lang !== article.lang || slug !== article.slug)
		.map(({ body }) => body)
		.join('\n');
	return removed
		.filter((path) => files.has(path.slice('/blog/'.length)) && !used.includes(path))
		.map((path) => ({ path: `public${path}`, mode: '100644', type: 'blob', sha: null }));
};

/** Commits one article and its images to the main branch. */
export const saveArticle = async (
	form: FormData
): Promise<{ sha: string } | { error: EditorError }> => {
	if (!token) return { error: 'unconfigured' };

	const text = (name: string) => String(form.get(name) ?? '').trim();
	const lang = text('lang');
	const slug = text('slug');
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
		const images = usedImages(text('images'), body);
		const path = `${FOLDER}/${lang}/${slug}.md`;

		const head = await getHead();
		const current = await readFile(path, head);
		if ((current?.sha ?? '') !== text('sha')) return { error: 'conflict' };
		await commit(
			head,
			`Blog: ${fields.data.title} (${lang}${fields.data.draft ? ', bozza' : ''})`,
			[
				{ path, mode: '100644', type: 'blob', content: source },
				...images,
				...(await unusedImages(head, { lang, slug }, current?.source ?? '', source))
			]
		);

		// Same id that Git gives to the file
		const size = Buffer.byteLength(source);
		return { sha: createHash('sha1').update(`blob ${size}\0${source}`).digest('hex') };
	} catch (error) {
		return { error: toError(error) };
	}
};

/** Deletes one article, in one language, and the images that no other article uses. */
export const deleteArticle = async (
	form: FormData
): Promise<{ deleted: true } | { error: EditorError }> => {
	if (!token) return { error: 'unconfigured' };
	const lang = form.get('lang');
	const slug = String(form.get('slug'));
	if ((lang !== 'it' && lang !== 'en') || !isSlug(slug)) return { error: 'invalid' };

	try {
		const path = `${FOLDER}/${lang}/${slug}.md`;
		const head = await getHead();
		const current = await readFile(path, head);
		if (!current || current.sha !== form.get('sha')) return { error: 'conflict' };
		await commit(head, `Blog: elimina ${slug} (${lang})`, [
			{ path, mode: '100644', type: 'blob', sha: null },
			...(await unusedImages(head, { lang, slug }, current.source))
		]);
		return { deleted: true };
	} catch (error) {
		return { error: toError(error) };
	}
};
