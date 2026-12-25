// Editor of the articles (EditorPage.astro): live preview, page address from the title, saving
import { marked } from 'marked';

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
		draft: string;
		published: string;
		errors: Record<string, string>;
	};

	let unsaved = false;
	let saving = false;
	let slugEdited = slug.value !== '';

	const showPreview = () => {
		preview.innerHTML = marked.parse(body.value, { async: false });
	};
	const showStatus = (text: string, error = false) => {
		status.textContent = text;
		status.toggleAttribute('data-error', error);
	};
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
		unsaved = true;
		if (event.target === body) showPreview();
		if (event.target === slug) slugEdited = slug.value !== '';
		if (event.target === title && !slugEdited) slug.value = toSlug(title.value);
	});

	// Enter in a field would press the first button, which publishes
	form.addEventListener('keydown', (event) => {
		if (event.key === 'Enter' && event.target instanceof HTMLInputElement) event.preventDefault();
	});

	window.addEventListener('beforeunload', (event) => {
		if (unsaved || saving) event.preventDefault();
	});

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		if (saving) return;
		const draft = (event.submitter as HTMLButtonElement | null)?.value !== 'false';
		const data = new FormData(form);
		data.set('draft', String(draft));
		// Left out of the form data once disabled
		data.set('lang', lang.value);

		saving = true;
		unsaved = false;
		buttons.forEach((button) => button.setAttribute('aria-disabled', 'true'));
		showStatus(messages.saving);
		let result: { sha?: string; error?: string };
		try {
			const response = await fetch('/api/articles', { method: 'POST', body: data });
			result = await response.json();
		} catch {
			result = { error: 'failed' };
		}
		saving = false;
		buttons.forEach((button) => button.removeAttribute('aria-disabled'));

		if (!result.sha) {
			unsaved = true;
			showStatus(messages.errors[result.error ?? 'failed'] ?? messages.errors.failed, true);
			return;
		}
		sha.value = result.sha;
		fixPath();
		form.toggleAttribute('data-published', !draft);
		showStatus(draft ? messages.draft : messages.published);
		// Reloading the page opens the saved article
		const query = new URLSearchParams({ lang: lang.value, slug: slug.value });
		history.replaceState(null, '', `${location.pathname}?${query}`);
	});

	showPreview();
}
