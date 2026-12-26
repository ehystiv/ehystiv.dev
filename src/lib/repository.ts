// Reads and commits files of this repository through the GitHub API, for the editors of /terminal.
// Call these functions only after the session check (isOwner).
import { createHash } from 'node:crypto';

const API = 'https://api.github.com/repos/ehystiv/ehystiv.dev';
export const BRANCH = 'main';

/** Fine-grained token with write access to the contents of this repository only. */
const token = import.meta.env.GITHUB_EDITOR_TOKEN as string | undefined;

export const editorConfigured = Boolean(token);

/** Codes of the messages in `translations[locale].terminal`, under `editor` and `book_editor` */
export type EditorError =
	| 'unauthorized'
	| 'unconfigured'
	| 'invalid'
	| 'image'
	| 'upload'
	| 'isbn'
	| 'year'
	| 'cover'
	| 'conflict'
	| 'forbidden'
	| 'failed';

export const request = (path: string, init: RequestInit = {}) =>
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

export class GitHubError extends Error {
	constructor(
		readonly status: number,
		message: string
	) {
		super(`${status} ${message}`);
	}
}

export const send = async <T>(path: string, body?: object, method = body ? 'POST' : 'GET') => {
	const response = await request(path, { method, ...(body && { body: JSON.stringify(body) }) });
	if (!response.ok) throw new GitHubError(response.status, `${path}: ${await response.text()}`);
	return (await response.json()) as T;
};

export const toError = (error: unknown): EditorError => {
	console.error('Error writing to GitHub:', error);
	// GitHub also answers 404 when the token can't see or write the repository
	return error instanceof GitHubError && [401, 403, 404].includes(error.status)
		? 'forbidden'
		: 'failed';
};

/** Entry of a Git tree: `content` or `sha` writes the file, a null `sha` deletes it. */
export interface TreeEntry {
	path: string;
	mode: string;
	type: string;
	content?: string;
	sha?: string | null;
}

export const getHead = async () =>
	(await send<{ object: { sha: string } }>(`git/ref/heads/${BRANCH}`)).object.sha;

export const readFile = async (path: string, ref: string) => {
	const response = await request(`contents/${path}?ref=${ref}`);
	if (response.status === 404) return null;
	if (!response.ok) throw new GitHubError(response.status, path);
	const { content, sha } = (await response.json()) as { content: string; sha: string };
	return { sha, source: Buffer.from(content, 'base64').toString('utf8') };
};

/** Commits the changes on top of `head`, which starts a deploy. */
export const commit = async (head: string, message: string, entries: TreeEntry[]) => {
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

/** Same id that Git gives to a file with this content */
export const blobSha = (source: string) =>
	createHash('sha1')
		.update(`blob ${Buffer.byteLength(source)}\0${source}`)
		.digest('hex');
