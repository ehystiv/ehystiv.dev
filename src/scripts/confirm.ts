// Opens a ConfirmDialog.astro. Use it instead of the browser's confirm() and alert().

/** True when the visitor confirms; Esc, a click outside and the other answer are a no. */
export const askConfirm = (id: string, values: Record<string, string> = {}): Promise<boolean> => {
	const dialog = document.getElementById(id) as HTMLDialogElement;
	const text = dialog.querySelector<HTMLElement>('[data-confirm-text]')!;
	const time = dialog.querySelector<HTMLElement>('[data-confirm-time]')!;
	const answers = [...dialog.querySelectorAll<HTMLButtonElement>('button')];

	text.textContent = text.dataset.confirmText!.replace(
		/\{(\w+)\}/g,
		(placeholder, name: string) => values[name] ?? placeholder
	);
	time.textContent = new Date().toLocaleTimeString(document.documentElement.lang, {
		hour: '2-digit',
		minute: '2-digit'
	});

	return new Promise((resolve) => {
		const listeners = new AbortController();
		const { signal } = listeners;

		dialog.addEventListener(
			'keydown',
			(event) => {
				if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
				event.preventDefault();
				const step = event.key === 'ArrowDown' ? 1 : -1;
				const current = answers.indexOf(document.activeElement as HTMLButtonElement);
				answers[(current + step + answers.length) % answers.length].focus();
			},
			{ signal }
		);
		// One selected answer at a time, for the pointer too
		answers.forEach((answer) =>
			answer.addEventListener('pointerenter', () => answer.focus(), { signal })
		);
		// The form covers the whole dialog, so only the backdrop has the dialog itself as target
		dialog.addEventListener(
			'click',
			(event) => {
				if (event.target === dialog) dialog.close('cancel');
			},
			{ signal }
		);
		dialog.addEventListener(
			'close',
			() => {
				listeners.abort();
				resolve(dialog.returnValue === 'confirm');
			},
			{ signal }
		);

		// Esc leaves the previous answer here
		dialog.returnValue = '';
		dialog.showModal();
	});
};
