import data from './books.json';

export interface Book {
	title: string;
	/** Comma-separated if more than one */
	author?: string;
	/** ISBN-10 or ISBN-13, used to find the cover at build time when there is no other */
	isbn?: string;
	/** Year I finished reading it: drives the year filter. Omit if unknown ("undated" filter) */
	year?: number;
	/** Reading it now: shown in the "currently reading" block, outside the year filter */
	reading?: boolean;
	/** Remote cover URL (e.g. from the book tracker export). Tried before Open Library */
	coverUrl?: string;
	/**
	 * Optional local cover, relative to `src/assets/books/` (e.g. `dune.webp`).
	 * Overrides the Open Library cover: use it when that one is missing or ugly.
	 */
	cover?: string;
}

/**
 * Books I've read (no comics), written by the book editor of /terminal: the file is JSON so that
 * the editor can rewrite it. Order inside the same year is kept; years are sorted newest first,
 * undated books last. Covers are optimized at build time, tried in this order: local `cover`,
 * `coverUrl`, Open Library and IBS by ISBN; if all fail, a typographic placeholder is shown.
 * Remote hosts must be listed in `cover-hosts.mjs`.
 */
export const books: Book[] = data;
