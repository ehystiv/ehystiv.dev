// Library page: switches between list and 3D, and drives the card of the selected volume.
// three.js is downloaded only when the 3D view is actually shown.
import type { Engine, Target } from './engine';
import { setupSearch } from './search';
import { readFloorplan, type VolumeType } from './volumes';

type View = '3d' | 'list' | 'unsupported';
type Issue = 'webgl' | 'privacy' | 'error';

const CARD_COLORS: Record<VolumeType, string> = {
	article: 'var(--color-accent)',
	link: 'var(--color-accent-alt)',
	inspiration: 'var(--color-accent-hot)'
};

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

export const setupLibrary = () => {
	const root = document.documentElement;
	const list = byId('library-list');
	const canvas = byId<HTMLCanvasElement>('library-canvas');
	const card = byId('library-card');
	const hint = byId('library-hint');
	const viewButton = byId<HTMLButtonElement>('library-view');
	const cardPart = <T extends HTMLElement>(name: string) =>
		card.querySelector<T>(`[data-card="${name}"]`)!;

	const plan = readFloorplan(list);
	const { volumes } = plan;
	let engine: Engine | null = null;
	let loading = false;
	let selected: Target | null = null;

	const currentView = () => root.dataset.library as View;

	/* ---------- Selected volume ---------- */
	const setHash = (id: string) =>
		history.replaceState(history.state, '', id ? `#${id}` : location.pathname + location.search);

	const fillCard = (index: number) => {
		cardPart('action').hidden = false;
		const volume = volumes[index];
		const isExternal = volume.type !== 'article';
		card.style.setProperty('--card-color', CARD_COLORS[volume.type]);
		card.lang = volume.lang;
		cardPart('kind').textContent = volume.kind;
		cardPart('title').textContent = volume.title;
		cardPart('meta').textContent = volume.meta;
		cardPart('text').textContent = volume.text;
		cardPart('action-label').textContent = volume.action;
		cardPart('action-icon').textContent = isExternal ? '↗' : '→';
		cardPart('new-tab').hidden = !isExternal;
		const action = cardPart<HTMLAnchorElement>('action');
		action.href = volume.href;
		action.target = isExternal ? '_blank' : '';
		action.rel = isExternal ? 'noopener noreferrer' : '';
	};

	// Easter egg: the cat hiding in the 3D view (cat.ts)
	const fillCatCard = (spot: number) => {
		const { kind, title, notes } = byId('library-cat').dataset;
		const note = JSON.parse(notes!)[spot] as { meta: string; text: string };
		card.style.setProperty('--card-color', 'var(--color-accent-alt)');
		card.lang = root.lang;
		cardPart('kind').textContent = kind!;
		cardPart('title').textContent = title!;
		cardPart('meta').textContent = note.meta;
		cardPart('text').textContent = note.text;
		cardPart('action').hidden = true;
	};

	const select = (target: Target | null) => {
		selected = target;
		card.hidden = target === null;
		if (target === null) {
			setHash('');
			engine?.focus(null);
			return;
		}
		if (target === 'cat') {
			fillCatCard(engine!.catSpot());
			setHash('');
		} else {
			fillCard(target);
			setHash(volumes[target].id);
		}
		hint.dataset.done = '';
		// Tell the camera which part of the screen is covered by the card and, on phones, by the search
		const sheet = window.matchMedia('(max-width: 767px)').matches;
		const box = card.getBoundingClientRect();
		engine?.focus(target, {
			top: sheet ? byId('library-query').getBoundingClientRect().bottom : 0,
			right: sheet ? 0 : window.innerWidth - box.left,
			bottom: sheet ? window.innerHeight - box.top : 0
		});
	};

	const stepBy = (delta: number) => {
		if (volumes.length === 0) return;
		// With nothing open, start from where the visitor is
		if (typeof selected !== 'number') select(engine?.closest() ?? 0);
		else select((selected + delta + volumes.length) % volumes.length);
	};

	const selectFromHash = () => {
		const index = volumes.findIndex(({ id }) => `#${id}` === decodeURIComponent(location.hash));
		if (index !== -1 && index !== selected) select(index);
	};

	const search = setupSearch({
		list,
		volumes,
		is3d: () => currentView() === '3d',
		onPick: (index) => {
			select(index);
			// The picked result is gone with its panel: go on from the card
			cardPart('action').focus({ preventScroll: true });
		}
	});

	/* ---------- View ---------- */
	const setView = (view: View) => {
		root.dataset.library = view;
		viewButton.textContent =
			(view === '3d' ? viewButton.dataset.labelList : viewButton.dataset.labelEnter) ?? '';
		engine?.setActive(view === '3d');
		search.refresh();
		if (view === '3d') void start();
	};

	// Say why the list is showing instead of the 3D view
	const showIssue = (issue: Issue, detail = '') => {
		root.dataset.libraryIssue = issue;
		const box = byId('library-issue');
		box.hidden = false;
		box.querySelectorAll<HTMLElement>('[data-issue]').forEach((message) => {
			message.hidden = message.dataset.issue !== issue;
		});
		byId('library-issue-detail').textContent = detail;
		if (currentView() !== 'unsupported') setView('unsupported');
	};

	const start = async () => {
		if (engine || loading) return;
		loading = true;
		try {
			const { createEngine } = await import('./engine');
			const css = getComputedStyle(root);
			const color = (name: string) => css.getPropertyValue(name).trim();
			engine = await createEngine({
				canvas,
				plan,
				palette: {
					accent: color('--color-accent'),
					alt: color('--color-accent-alt'),
					hot: color('--color-accent-hot'),
					bg: color('--color-bg')
				},
				onSelect: select,
				onMove: () => (hint.dataset.done = ''),
				onLost: () => showIssue('error', 'WebGL context lost')
			});
			engine.setActive(currentView() === '3d');
			// A volume may have been picked while the 3D view was loading
			if (selected !== null) select(selected);
			else selectFromHash();
		} catch (error) {
			console.error('[library] 3D view unavailable, showing the list', error);
			showIssue('error', error instanceof Error ? error.message : String(error));
		} finally {
			loading = false;
		}
	};

	viewButton.addEventListener('click', () => {
		const view = currentView() === '3d' ? 'list' : '3d';
		try {
			localStorage.setItem('library-view', view);
		} catch {
			// storage unavailable: the choice lasts for this page only
		}
		// After a failure start over with a clean canvas
		if (currentView() === 'unsupported') location.reload();
		else setView(view);
	});

	const [previousButton, nextButton] = [byId('library-prev'), byId('library-next')];
	previousButton.addEventListener('click', () => stepBy(-1));
	nextButton.addEventListener('click', () => stepBy(1));
	previousButton.hidden = nextButton.hidden = volumes.length === 0;

	const close = () => {
		// The focused element is about to disappear with the card
		if (card.contains(document.activeElement)) {
			(nextButton.hidden ? viewButton : nextButton).focus({ preventScroll: true });
		}
		select(null);
	};
	byId('library-close').addEventListener('click', close);
	document.addEventListener('keydown', (event) => {
		if (event.key === 'Escape' && selected !== null) close();
	});
	window.addEventListener('hashchange', selectFromHash);

	setView(currentView());
	if (currentView() === 'unsupported') showIssue(root.dataset.libraryIssue as Issue);
};
