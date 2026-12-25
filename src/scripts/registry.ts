// Selection in the registries (src/styles/registry.css): one open panel at a time
document.querySelectorAll<HTMLElement>('[data-registry]').forEach((registry) => {
	const entries = [...registry.querySelectorAll<HTMLButtonElement>('.registry-entry')];
	const sideBySide = window.matchMedia('(min-width: 1024px)');
	const panelOf = (entry: HTMLButtonElement) =>
		document.getElementById(entry.getAttribute('aria-controls') ?? '');
	const isOpen = (entry: HTMLButtonElement) => entry.getAttribute('aria-expanded') === 'true';

	// Opens one entry and closes the others; null closes them all
	const open = (selected: HTMLButtonElement | null) => {
		entries.forEach((entry) => {
			const active = entry === selected;
			entry.setAttribute('aria-expanded', String(active));
			const panel = panelOf(entry);
			panel?.toggleAttribute('data-open', active);
			panel?.classList.toggle('is-entering', active);
		});
	};

	entries.forEach((entry) => {
		entry.addEventListener('click', () => {
			// Beside the list there is always one panel open; below its entry it can be closed
			if (isOpen(entry)) {
				if (!sideBySide.matches) open(null);
				return;
			}
			const top = entry.getBoundingClientRect().top;
			open(entry);
			const shift = entry.getBoundingClientRect().top - top;
			if (shift !== 0) window.scrollBy({ top: shift, behavior: 'instant' });
		});
	});

	sideBySide.addEventListener('change', () => {
		if (sideBySide.matches && !entries.some(isOpen)) open(entries[0]);
	});
});
