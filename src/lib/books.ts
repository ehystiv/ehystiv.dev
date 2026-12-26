// Books read from and written to the repository, for the book editor of /terminal.
// Call these functions only after the session check (isOwner).
import { coverHosts } from '../data/cover-hosts.mjs';
import type { Book } from '../data/books';
import {
	blobSha,
	BRANCH,
	commit,
	editorConfigured,
	getHead,
	readFile,
	toError,
	type EditorError,
	type TreeEntry
} from './repository';

const FILE = 'src/data/books.json';
const COVERS = 'src/assets/books';

export interface BookList {
	books: Book[];
	/** Version of the file: a change made on an older one is refused */
	sha: string;
}

type Result = BookList | { error: EditorError };

export const currentYear = () =>
	Number(new Date().toLocaleDateString('en', { year: 'numeric', timeZone: 'Europe/Rome' }));

/** The books in the repository, newer than the ones of the last deploy; null when unreadable. */
export const readBooks = async (): Promise<BookList | null> => {
	try {
		const file = await readFile(FILE, BRANCH);
		return file && { books: JSON.parse(file.source) as Book[], sha: file.sha };
	} catch (error) {
		console.error('Error reading the books on GitHub:', error);
		return null;
	}
};

/** Checks the control digit, so a typing mistake doesn't leave the book without its cover. */
const isIsbn = (isbn: string) => {
	const digits = [...isbn].map((digit) => (digit === 'X' ? 10 : Number(digit)));
	if (/^\d{13}$/.test(isbn)) {
		return digits.reduce((sum, digit, i) => sum + digit * (i % 2 ? 3 : 1), 0) % 10 === 0;
	}
	return (
		/^\d{9}[\dX]$/.test(isbn) &&
		digits.reduce((sum, digit, i) => sum + digit * (10 - i), 0) % 11 === 0
	);
};

/** The build skips the covers of any other host. */
const isCoverUrl = (text: string) => {
	if (!URL.canParse(text)) return false;
	const { protocol, hostname } = new URL(text);
	return (
		protocol === 'https:' &&
		coverHosts.some((host) =>
			host.startsWith('**.') ? hostname.endsWith(host.slice(2)) : hostname === host
		)
	);
};

const parseBook = (form: FormData): Book | { error: EditorError } => {
	const text = (name: string) => String(form.get(name) ?? '').trim();
	const [title, author, coverUrl] = [text('title'), text('author'), text('coverUrl')];
	const isbn = text('isbn').replace(/[\s-]/g, '').toUpperCase();
	const reading = text('status') === 'reading';
	const year = reading ? '' : text('year');

	if (!title) return { error: 'invalid' };
	if (isbn && !isIsbn(isbn)) return { error: 'isbn' };
	if (year && !(/^\d{4}$/.test(year) && Number(year) >= 1900 && Number(year) <= currentYear())) {
		return { error: 'year' };
	}
	if (coverUrl && !isCoverUrl(coverUrl)) return { error: 'cover' };
	return {
		title,
		...(author && { author }),
		...(isbn && { isbn }),
		...(reading && { reading }),
		...(year && { year: Number(year) }),
		...(coverUrl && { coverUrl })
	};
};

/** Commits the list returned by `change`, which gets the position of the book, or -1 for a new one. */
const update = async (
	form: FormData,
	change: (books: Book[], index: number) => { books: Book[]; message: string; removed?: Book }
): Promise<Result> => {
	try {
		const head = await getHead();
		const file = await readFile(FILE, head);
		// The position is right only on the version that the page has shown
		if (!file || file.sha !== form.get('sha')) return { error: 'conflict' };
		const current = JSON.parse(file.source) as Book[];
		const index = Number(form.get('index') || -1);
		if (index !== -1 && !current[index]) return { error: 'invalid' };

		const { books, message, removed } = change(current, index);
		const source = `${JSON.stringify(books, null, '\t')}\n`;
		// Nothing changed: no commit and no deploy
		if (source === file.source) return { books, sha: file.sha };

		const entries: TreeEntry[] = [{ path: FILE, mode: '100644', type: 'blob', content: source }];
		const cover = removed?.cover;
		if (cover && !books.some((book) => book.cover === cover)) {
			const path = `${COVERS}/${cover}`;
			// GitHub refuses to delete a file that doesn't exist
			if (await readFile(path, head)) {
				entries.push({ path, mode: '100644', type: 'blob', sha: null });
			}
		}
		await commit(head, message, entries);
		return { books, sha: blobSha(source) };
	} catch (error) {
		return { error: toError(error) };
	}
};

/** Adds a book or changes one. */
export const saveBook = async (form: FormData): Promise<Result> => {
	if (!editorConfigured) return { error: 'unconfigured' };
	const book = parseBook(form);
	if ('error' in book) return book;

	return update(form, (books, index) => {
		const before = books[index];
		const after = before?.cover ? { ...book, cover: before.cover } : book;
		const status = book.reading ? 'in lettura' : 'letto';
		if (before && Boolean(before.reading) === Boolean(book.reading)) {
			return { books: books.with(index, after), message: `Libri: modifica ${book.title}` };
		}
		// New, or with a new status: on top, so it comes first in its year
		return {
			books: [after, ...books.filter((_, i) => i !== index)],
			message: `Libri: ${book.title} (${status})`
		};
	});
};

/** Deletes a book, and its local cover. */
export const deleteBook = async (form: FormData): Promise<Result> => {
	if (!editorConfigured) return { error: 'unconfigured' };
	if (!/^\d+$/.test(String(form.get('index')))) return { error: 'invalid' };
	return update(form, (books, index) => ({
		books: books.filter((_, i) => i !== index),
		message: `Libri: elimina ${books[index].title}`,
		removed: books[index]
	}));
};
