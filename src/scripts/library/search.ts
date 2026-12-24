// Search of the library page. In the list view it filters the entries in place; in the 3D view it
// shows the matches in a panel, and picking one flies to that volume.
import type { Volume } from './volumes';

export interface SearchOptions {
	list: HTMLElement;
	volumes: Volume[];
	is3d: () => boolean;
	onPick: (index: number) => void;
}

export interface Search {
	/** The view changed: move the matches from the panel to the list, or the other way around. */
	refresh: () => void;
}

/** Lower case, without accents: "perche" finds "Perché". */
const normalize = (value: string) =>
	value
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase();

export const setupSearch = ({ list, volumes, is3d, onPick }: SearchOptions): Search => {
	const form = document.getElementById('library-search') as HTMLFormElement;
	const input = form.querySelector('input')!;
	const status = form.querySelector<HTMLElement>('[role="status"]')!;
	const hits = form.querySelector('ul')!;
	const template = form.querySelector('template')!;

	const entries = [...list.querySelectorAll<HTMLElement>('[data-shelf] li[id]')].map((element) => ({
		element,
		text: normalize(
			['[data-title], a', '[data-meta]', '[data-text]']
				.map((selector) => element.querySelector(selector)?.textContent ?? '')
				.join(' ')
		)
	}));
	const shelves = [...list.querySelectorAll<HTMLElement>('[data-shelf]')];
	const books = volumes.map(({ title, meta, text }, index) => ({
		index,
		title: normalize(title),
		text: normalize(`${title} ${meta} ${text}`)
	}));

	/** Words of the query: an entry has to contain them all, in any order. */
	const words = () => normalize(input.value).split(/\s+/).filter(Boolean);

	const showCount = (count: number) => {
		const { none, one, many } = status.dataset;
		status.textContent =
			count === 0 ? none! : count === 1 ? one! : many!.replace('{n}', `${count}`);
	};

	const filterList = (query: string[]) => {
		let count = 0;
		entries.forEach(({ element, text }) => {
			const found = query.every((word) => text.includes(word));
			element.hidden = !found;
			if (found) count++;
		});
		shelves.forEach((shelf) => {
			shelf.hidden = query.length > 0 && !shelf.querySelector('li[id]:not([hidden])');
		});
		if (query.length > 0) showCount(count);
	};

	const createHit = (index: number) => {
		const { type, kind, title, meta, lang } = volumes[index];
		const hit = template.content.cloneNode(true) as DocumentFragment;
		const button = hit.querySelector('button')!;
		button.dataset.type = type;
		Object.entries({ kind, title, meta }).forEach(([name, value]) => {
			const part = hit.querySelector<HTMLElement>(`[data-hit="${name}"]`)!;
			part.textContent = value;
			if (name !== 'kind') part.lang = lang || document.documentElement.lang;
		});
		button.addEventListener('click', () => {
			closePanel();
			onPick(index);
		});
		return hit;
	};

	const showPanel = (query: string[]) => {
		const found = books.filter(({ text }) => query.every((word) => text.includes(word)));
		// Matches in the title first; the sort is stable, so the order of the shelves is kept
		const missing = ({ title }: (typeof books)[number]) =>
			query.filter((word) => !title.includes(word)).length;
		found.sort((a, b) => missing(a) - missing(b));
		hits.replaceChildren(...found.map(({ index }) => createHit(index)));
		hits.scrollTop = 0;
		hits.hidden = found.length === 0;
		showCount(found.length);
	};

	const closePanel = () => {
		hits.hidden = true;
		status.textContent = '';
	};

	const update = () => {
		const query = words();
		closePanel();
		filterList(is3d() ? [] : query);
		if (is3d() && query.length > 0) showPanel(query);
		else if (is3d()) hits.replaceChildren();
	};

	const isOpen = () => is3d() && status.textContent !== '';

	input.addEventListener('input', update);
	input.addEventListener('focus', () => {
		if (is3d() && !isOpen()) update();
	});

	form.addEventListener('submit', (event) => {
		event.preventDefault();
		if (isOpen()) hits.querySelector('button')?.click();
	});

	form.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') {
			// Nothing left to close here: let the page close the card
			if (!isOpen() && !input.value) return;
			event.preventDefault();
			if (isOpen()) {
				input.focus();
				closePanel();
			} else {
				input.value = '';
				update();
			}
		} else if (isOpen() && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
			event.preventDefault();
			const stops = [input, ...hits.querySelectorAll('button')];
			const from = stops.indexOf(document.activeElement as HTMLInputElement);
			const to = from + (event.key === 'ArrowDown' ? 1 : -1);
			stops[(to + stops.length) % stops.length].focus();
		}
		// The 3D view walks with WASD and the arrows, listening on the whole window
		event.stopPropagation();
	});

	// Close the panel when the visitor goes elsewhere. Safari does not focus clicked buttons, so a
	// lost focus counts only when something else takes it.
	const leave = (target: EventTarget | null) => {
		if (isOpen() && target instanceof Node && !form.contains(target)) closePanel();
	};
	form.addEventListener('focusout', (event) => leave(event.relatedTarget));
	document.addEventListener('pointerdown', (event) => leave(event.target));

	return {
		refresh: () => {
			update();
			// Entering the 3D view shows the scene, not the panel: it opens again from the field
			if (is3d()) closePanel();
		}
	};
};
