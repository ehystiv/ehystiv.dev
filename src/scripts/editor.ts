// Editor of the articles (EditorPage.astro): live preview, page address from the title, saving
import { marked } from 'marked';
import { askConfirm } from './confirm';
import { resizeImage } from './resize-image';

const form = document.querySelector<HTMLFormElement>('#editor');

if (form) {
	const field = <T extends HTMLElement = HTMLInputElement>(name: string) =>
		form.elements.namedItem(name) as unknown as T;
	const [sha, title, slug] = [field('sha'), field('title'), field('slug')];
	const lang = field<HTMLSelectElement>('lang');
	const body = field<HTMLTextAreaElement>('body');
	const preview = document.querySelector<HTMLElement>('#editor-preview')!;
	const status = document.querySelector<HTMLElement>('#editor-status')!;
	const buttons = form.querySelectorAll<HTMLButtonElement>('button[type="submit"]');
	const messages = JSON.parse(form.dataset.messages!) as {
		saving: string;
		deleting: string;
		uploading: string;
		uploaded: string;
		image_alt: string;
		draft: string;
		published: string;
		errors: Record<string, string>;
	};

	let unsaved = false;
	/** Saving or uploading: one request at a time */
	let busy = false;
	let slugEdited = slug.value !== '';

	/** Images uploaded from this page, by public address: their Git id and a local copy */
	const images = new Map<string, { sha: string; url: string }>();

	const showPreview = () => {
		// In a template nothing loads yet: the new images are on the site only after the deploy
		const template = document.createElement('template');
		template.innerHTML = marked.parse(body.value, { async: false });
		template.content.querySelectorAll('img').forEach((img) => {
			const local = images.get(img.getAttribute('src') ?? '');
			if (local) img.src = local.url;
		});
		preview.replaceChildren(template.content);
	};
	const showStatus = (text: string, error = false) => {
		status.textContent = text;
		status.toggleAttribute('data-error', error);
	};
	const showError = (code = 'failed') =>
		showStatus(messages.errors[code] ?? messages.errors.failed, true);
	const toSlug = (text: string) =>
		text
			.normalize('NFD')
			.replace(/\p{M}/gu, '')
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '');

	// The address and the language are the path of the file: fixed once it exists
	const fixPath = () => {
		slug.readOnly = true;
		lang.disabled = true;
	};

	form.addEventListener('input', (event) => {
		if (event.target === picker) return;
		unsaved = true;
		if (event.target === body) showPreview();
		if (event.target === slug) slugEdited = slug.value !== '';
		if (event.target === title && !slugEdited) slug.value = toSlug(title.value);
	});

	// Enter in a field would press the first button, which publishes
	form.addEventListener('keydown', (event) => {
		if (
			event.key === 'Enter' &&
			event.target instanceof HTMLInputElement &&
			event.target !== picker
		) {
			event.preventDefault();
		}
	});

	// Links of this page ask with our dialog
	document.addEventListener('click', async (event) => {
		const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
		const newTab = event.metaKey || event.ctrlKey || event.shiftKey || link?.target === '_blank';
		const samePage = link?.getAttribute('href')?.startsWith('#');
		if (!link || newTab || samePage || !unsaved || event.defaultPrevented) return;
		event.preventDefault();
		if (!(await askConfirm('confirm-leave'))) return;
		unsaved = false;
		location.assign(link.href);
	});

	// Closing or reloading the tab: here browsers only allow their own dialog
	window.addEventListener('beforeunload', (event) => {
		if (unsaved || busy) event.preventDefault();
	});

	const post = async (
		url: string,
		data: FormData,
		method = 'POST'
	): Promise<{ sha?: string; path?: string; deleted?: boolean; error?: string }> => {
		busy = true;
		buttons.forEach((button) => button.setAttribute('aria-disabled', 'true'));
		try {
			return await (await fetch(url, { method, body: data })).json();
		} catch {
			return { error: 'failed' };
		} finally {
			busy = false;
			buttons.forEach((button) => button.removeAttribute('aria-disabled'));
		}
	};

	const addImage = async (file: File) => {
		if (busy) return;
		busy = true;
		showStatus(messages.uploading);
		let blob: Blob;
		try {
			blob = await resizeImage(file);
		} catch {
			busy = false;
			showError('upload');
			return;
		}
		const data = new FormData();
		data.set('image', blob);
		data.set('name', toSlug(file.name.replace(/\.[^.]*$/, '')));
		const { path, sha: imageSha, error } = await post('/api/images', data);
		if (!path || !imageSha) {
			showError(error);
			return;
		}
		images.set(path, { sha: imageSha, url: URL.createObjectURL(blob) });

		// On its own line, with the description selected: typing replaces it
		const at = body.selectionEnd;
		const text = body.value.slice(0, at);
		const before = /(^|\n\n)$/.test(text) ? '' : text.endsWith('\n') ? '\n' : '\n\n';
		body.setRangeText(`${before}![${messages.image_alt}](${path})\n\n`, at, at, 'end');
		const alt = at + before.length + 2;
		body.focus();
		body.setSelectionRange(alt, alt + messages.image_alt.length);
		unsaved = true;
		showPreview();
		showStatus(messages.uploaded);
	};

	const picker = document.querySelector<HTMLInputElement>('#editor-image')!;
	picker.addEventListener('change', async () => {
		const file = picker.files?.[0];
		if (file) await addImage(file);
		// The same file can be picked again
		picker.value = '';
	});
	body.addEventListener('paste', (event) => {
		const file = [...(event.clipboardData?.files ?? [])].find(({ type }) =>
			type.startsWith('image/')
		);
		if (!file) return;
		event.preventDefault();
		void addImage(file);
	});

	const remove = document.querySelector<HTMLButtonElement>('#editor-delete')!;
	remove.addEventListener('click', async () => {
		if (busy || !(await askConfirm('confirm-delete', { lang: lang.value.toUpperCase() }))) return;
		const data = new FormData();
		data.set('lang', lang.value);
		data.set('slug', slug.value);
		data.set('sha', sha.value);
		showStatus(messages.deleting);
		const { deleted, error } = await post('/api/articles', data, 'DELETE');
		if (!deleted) {
			showError(error);
			return;
		}
		unsaved = false;
		location.assign(remove.dataset.back!);
	});

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		if (busy) return;
		const draft = (event.submitter as HTMLButtonElement | null)?.value !== 'false';
		const data = new FormData(form);
		data.set('draft', String(draft));
		// Left out of the form data once disabled
		data.set('lang', lang.value);

		data.set('images', JSON.stringify([...images].map(([path, { sha }]) => ({ path, sha }))));

		unsaved = false;
		showStatus(messages.saving);
		const result = await post('/api/articles', data);
		if (!result.sha) {
			unsaved = true;
			showError(result.error);
			return;
		}
		sha.value = result.sha;
		remove.hidden = false;
		fixPath();
		form.toggleAttribute('data-published', !draft);
		showStatus(draft ? messages.draft : messages.published);
		// Reloading the page opens the saved article
		const query = new URLSearchParams({ lang: lang.value, slug: slug.value });
		history.replaceState(null, '', `${location.pathname}?${query}`);
	});

	showPreview();
}
