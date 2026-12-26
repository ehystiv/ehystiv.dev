// Book editor of the terminal (TerminalBooks.astro): draws the lists, adds, changes and deletes
import type { Book } from '../data/books';
import type { BookList } from '../lib/books';
import { askConfirm } from './confirm';

const root = document.querySelector<HTMLElement>('#books-editor');

if (root) {
	const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
		root.querySelector<T>(selector)!;
	const messages = JSON.parse(root.dataset.messages!) as {
		saving: string;
		saved: string;
		deleted: string;
		undated: string;
		all: string;
		empty: string;
		errors: Record<string, string>;
	};
	const thisYear = root.dataset.year!;
	let { books, sha } = JSON.parse(root.dataset.list!) as BookList;
	/** One change at a time: each one needs the version left by the previous one */
	let busy = false;

	const status = find('[data-status]');
	const search = find<HTMLInputElement>('[data-search]');
	const yearFilter = find<HTMLSelectElement>('[data-year-filter]');
	const rowTemplate = find<HTMLTemplateElement>('[data-row]');
	const dialog = find<HTMLDialogElement>('[data-dialog]');
	const dialogStatus = find('[data-dialog-status]');
	const form = find<HTMLFormElement>('[data-form]');
	const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;

	const show = (element: HTMLElement, text: string, error = false) => {
		element.textContent = text;
		element.toggleAttribute('data-error', error);
	};
	const errorText = (code = 'failed') => messages.errors[code] ?? messages.errors.failed;

	/** Ignores case and accents */
	const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

	const drawRows = (name: 'reading' | 'read', indexes: number[]) => {
		find(`[data-count="${name}"]`).textContent = String(indexes.length);
		const rows = indexes.map((index) => {
			const book = books[index];
			const row = rowTemplate.content.cloneNode(true) as DocumentFragment;
			row.querySelector('[data-title]')!.textContent = book.title;
			row.querySelector('[data-meta]')!.textContent = [
				book.author,
				!book.reading && (book.year ?? messages.undated)
			]
				.filter(Boolean)
				.join(' · ');
			row.querySelectorAll('[data-name]').forEach((label) => {
				label.textContent = `: ${book.title}`;
			});
			row.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((button) => {
				button.dataset.index = String(index);
				if (button.dataset.action === 'finish') button.hidden = !book.reading;
			});
			return row;
		});
		if (rows.length > 0) {
			find(`[data-books="${name}"]`).replaceChildren(...rows);
			return;
		}
		const empty = document.createElement('li');
		empty.className = 'border-t border-[var(--color-border)] py-3 text-[var(--color-muted)]';
		empty.textContent = messages.empty;
		find(`[data-books="${name}"]`).replaceChildren(empty);
	};

	const drawRead = () => {
		const words = plain(search.value).split(/\s+/).filter(Boolean);
		const matches = books
			.map((book, index) => ({ book, index, year: String(book.year ?? 'undated') }))
			.filter(({ book, year }) => {
				if (book.reading) return false;
				if (yearFilter.value !== 'all' && year !== yearFilter.value) return false;
				const text = plain(`${book.title} ${book.author ?? ''}`);
				return words.every((word) => text.includes(word));
			})
			// Same order as the site: newest year first, undated last
			.sort((a, b) => (b.book.year ?? 0) - (a.book.year ?? 0));
		drawRows(
			'read',
			matches.map(({ index }) => index)
		);
	};

	const draw = (selected = yearFilter.value) => {
		const read = books.filter((book) => !book.reading);
		const years = [...new Set(read.map((book) => book.year ?? 0))].sort((a, b) => b - a);
		yearFilter.replaceChildren(
			new Option(messages.all, 'all'),
			...years.map((year) =>
				year ? new Option(String(year)) : new Option(messages.undated, 'undated')
			)
		);
		yearFilter.value = selected;
		// The last book of that year is gone
		if (!yearFilter.value) yearFilter.value = 'all';
		drawRows(
			'reading',
			books.flatMap((book, index) => (book.reading ? [index] : []))
		);
		drawRead();
	};

	/** Sends one change; true when it is saved. Errors go to `output`. */
	const send = async (method: 'POST' | 'DELETE', data: FormData, output: HTMLElement) => {
		if (busy) return false;
		busy = true;
		data.set('sha', sha);
		show(output, messages.saving);
		root.setAttribute('aria-busy', 'true');
		let result: BookList | { error?: string };
		try {
			result = await (await fetch('/api/books', { method, body: data })).json();
		} catch {
			result = {};
		}
		busy = false;
		root.removeAttribute('aria-busy');
		if (!('books' in result)) {
			show(output, errorText(result.error), true);
			return false;
		}
		({ books, sha } = result);
		show(output, '');
		draw();
		return true;
	};

	/** The pressed button is gone with its row, so the focus moves to the outcome */
	const showOutcome = (text: string) => {
		show(status, text);
		status.focus();
	};

	const fields = (book: Partial<Book>, index?: number) => ({
		index: index === undefined ? '' : String(index),
		title: book.title ?? '',
		author: book.author ?? '',
		isbn: book.isbn ?? '',
		coverUrl: book.coverUrl ?? '',
		status: book.reading ? 'reading' : 'read',
		year: String(book.year ?? '')
	});

	const showYear = () => {
		find('[data-year-field]').hidden = field('status').value === 'reading';
		// A hidden field with a wrong value would block the form without saying why
		field('year').disabled = field('status').value === 'reading';
	};

	const openForm = (book: Partial<Book>, index?: number) => {
		Object.entries(fields(book, index)).forEach(([name, value]) => (field(name).value = value));
		showYear();
		const title = find('#book-dialog-title');
		title.textContent = (index === undefined ? title.dataset.addTitle : title.dataset.editTitle)!;
		show(dialogStatus, '');
		dialog.showModal();
		field('title').focus();
	};

	find('[data-add]').addEventListener('click', () => {
		if (!busy) openForm({ reading: true });
	});
	find('[data-close]').addEventListener('click', () => dialog.close());
	// The outcome of a change in progress is shown in the dialog
	dialog.addEventListener('cancel', (event) => {
		if (busy) event.preventDefault();
	});
	field('status').addEventListener('change', () => {
		showYear();
		if (field('status').value === 'read' && !field('year').value) field('year').value = thisYear;
	});

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		if (!(await send('POST', new FormData(form), dialogStatus))) return;
		dialog.close();
		showOutcome(messages.saved);
	});

	root.addEventListener('click', async (event) => {
		const button = (event.target as Element).closest<HTMLButtonElement>('[data-action]');
		if (!button || busy) return;
		const index = Number(button.dataset.index);
		const book = books[index];

		if (button.dataset.action === 'edit') {
			openForm(book, index);
			return;
		}

		const data = new FormData();
		if (button.dataset.action === 'finish') {
			const changed = fields({ ...book, reading: false, year: Number(thisYear) }, index);
			Object.entries(changed).forEach(([name, value]) => data.set(name, value));
			if (await send('POST', data, status)) showOutcome(messages.saved);
			else status.focus();
			return;
		}

		if (!(await askConfirm('confirm-delete-book', { title: book.title }))) return;
		data.set('index', String(index));
		if (await send('DELETE', data, status)) showOutcome(messages.deleted);
		else status.focus();
	});

	search.addEventListener('input', () => {
		// A search looks through every year
		if (search.value) yearFilter.value = 'all';
		drawRead();
	});
	yearFilter.addEventListener('change', drawRead);

	draw(thisYear);
}
