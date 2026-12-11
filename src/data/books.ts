export interface Book {
	title: string;
	author: string;
	/** ISBN-10 or ISBN-13, used to fetch the cover from Open Library at build time */
	isbn?: string;
	/** Year I finished reading it: drives the year filter */
	year: number;
	/**
	 * Optional local cover, relative to `src/assets/books/` (e.g. `dune.webp`).
	 * Overrides the Open Library cover: use it when that one is missing or ugly.
	 */
	cover?: string;
}

/**
 * Books I've read. Order inside the same year is kept; years are sorted newest first.
 * Covers come from Open Library (by ISBN) and are optimized at build time;
 * without an ISBN or a cover a typographic placeholder is shown.
 *
 * Example:
 *
 * {
 * 	title: 'Dune',
 * 	author: 'Frank Herbert',
 * 	isbn: '9780441172719',
 * 	year: 2026
 * }
 */
export const books: Book[] = [];
