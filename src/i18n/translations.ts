export type Locale = 'it' | 'en';

export const translations = {
	it: {
		hero: {
			greeting: 'Ciao, sono',
			role: 'Full Stack Developer',
			description_pre: 'Costruisco applicazioni web robuste e scalabili. Specializzato in',
			description_post: ', e architetture moderne.',
			cta_projects: 'Vedi Progetti',
			cta_github: 'GitHub Profile',
			citation: 'Ma gli amici mi chiamano Stiv!'
		},
		projects: {
			pretitle: 'I miei lavori',
			title: 'PROGETTI',
			view_all: 'Vedi tutti su GitHub',
			spotlight_label: 'Ultimo rilascio',
			spotlight_download: 'Scarica',
			website: 'Sito',
			spotlight_platforms: 'Disponibile per',
			in_development: 'In sviluppo',
			categories: { desktop: 'App desktop', backend: 'Backend', larp: 'LARP' }
		},
		about: {
			pretitle: 'Chi sono',
			title: 'SU DI ME',
			p1_pre: 'Sono un',
			p1_post: 'del 1997, appassionato di tecnologia e sviluppo software.',
			p2_pre: 'Mi occupo di sviluppo web da diversi anni, specializzandomi in backend con',
			p2_mid: 'e frontend con',
			p2_and: 'e',
			p3: "Credo nel codice pulito, nelle architetture scalabili e nell'importanza di creare software che risolva problemi reali.",
			cta_contact: 'Contattami',
			tech_stack: 'Tech Stack'
		},
		footer: {
			description:
				'Full Stack Developer specializzato in Laravel, Vue.js, e architetture moderne. Costruisco soluzioni web robuste e scalabili.',
			quick_links: 'Link Rapidi',
			social: 'Social',
			rights: 'Tutti i diritti riservati.'
		},
		a11y: {
			skip_to_content: 'Vai al contenuto',
			new_tab: '(si apre in una nuova scheda)',
			home: 'Home',
			open_menu: 'Apri il menu',
			close_menu: 'Chiudi il menu',
			menu: 'Menu',
			close: 'Chiudi',
			status_bar: 'Barra di stato',
			pause_animations: 'Metti in pausa le animazioni',
			play_animations: 'Riprendi le animazioni',
			animations_label: 'Animazioni',
			joke_of_the_day: 'Battuta del giorno',
			github_stars: 'stelle su GitHub',
			language: 'Lingua',
			switch_language: 'English'
		},
		console: {
			title: '// CONNESSIONE RILEVATA',
			lines: [
				'Curiosare nel codice è permesso.',
				"Tra i Documenti c'è un file danneggiato. Tienilo premuto."
			]
		},
		nav: {
			projects: 'Progetti',
			library: 'Library',
			about: 'Su di me',
			personal: 'Personal',
			terminal: 'Terminale',
			github: 'GitHub'
		},
		library: {
			meta_title: 'Libreria | Stefano Bichicchi',
			meta_description: 'Articoli, link salvati e progetti che ispirano Stefano Bichicchi.',
			title: 'LIBRERIA',
			articles: 'Articoli',
			links: 'Link salvati',
			inspirations: 'Inspirations',
			article: 'Articolo',
			link: 'Link',
			inspiration: 'Progetto',
			read: 'Leggi',
			visit: 'Apri il link',
			visit_repo: 'Apri su GitHub',
			inspirations_intro:
				'Una collezione curata di strumenti, librerie e progetti che trovo interessanti o che uso quotidianamente.',
			empty_articles: 'Nessun articolo, per ora.',
			empty_links: 'Nessun link salvato, per ora.',
			links_error: 'I link salvati non sono raggiungibili. Riprova tra qualche minuto.',
			empty_inspirations: 'Nessun progetto, per ora.',
			inspirations_error:
				'I progetti su GitHub non sono raggiungibili. Riprova tra qualche minuto.',
			search: {
				label: 'Cerca nella libreria',
				placeholder: 'Cerca titolo, tema, autore',
				none: 'Nessun risultato',
				one: '1 risultato',
				many: '{n} risultati'
			},
			view_list: 'Elenco',
			view_3d: 'Entra in 3D',
			previous: 'Volume precedente',
			next: 'Volume successivo',
			close: 'Chiudi la scheda',
			selected: 'Volume selezionato',
			hint_mouse: 'Trascina per guardare. Rotella o WASD per muoverti. Clicca un volume.',
			hint_touch: 'Scorri in verticale per camminare, in orizzontale per girarti. Tocca un volume.',
			cat: {
				kind: 'Fuori catalogo',
				title: 'Gatto',
				notes: [
					{
						meta: 'Avvistamento 1 di 3',
						text: 'Nessuno ricorda di averlo archiviato. Dorme qui perché i dati sono caldi.'
					},
					{
						meta: 'Avvistamento 2 di 3',
						text: 'Ancora lui. Si è spostato appena hai distolto lo sguardo.'
					},
					{
						meta: 'Avvistamento 3 di 3',
						text: 'Ha finito i nascondigli. Sta decidendo se fidarsi di te.'
					},
					{
						meta: 'Residente',
						text: "Ti ha adottato. D'ora in poi ti aspetta all'ingresso."
					}
				]
			},
			back: 'Torna alla libreria',
			other_language: 'Questo articolo è disponibile solo in inglese.',
			issues: {
				webgl:
					"Il browser non offre WebGL 2, che serve per la vista 3D. Attiva l'accelerazione grafica nelle impostazioni del browser, poi riavvialo.",
				privacy:
					'Una protezione della privacy del browser blocca la vista 3D. Disattivala per questo sito, poi ricarica la pagina.',
				error: 'La vista 3D non è partita. Premi "Entra in 3D" per riprovare.',
				script: 'La vista 3D richiede JavaScript.'
			}
		},
		dialog: {
			incoming: 'Messaggio in arrivo',
			select: 'Seleziona',
			close: 'Annulla'
		},
		terminal: {
			meta_title: 'Terminale | Stefano Bichicchi',
			meta_description: 'Area riservata.',
			title: 'TERMINALE',
			restricted: 'Accesso riservato',
			personal: 'Terminale personale',
			login: 'Accedi con GitHub',
			logout: 'Esci',
			errors: {
				denied: 'Questo account GitHub non è autorizzato.',
				failed: 'Accesso non riuscito. Riprova.',
				unconfigured: 'Il login non è configurato in questo ambiente.'
			},
			updated: 'Aggiornato alle {time}',
			projects: 'Progetti',
			pull_requests: 'PR aperte',
			issues: 'Issue aperte',
			commits: 'Ultimi commit',
			books: 'Letture',
			reading: 'In corso',
			read_in: 'Letti nel {year}',
			links: 'Da leggere',
			latest_links: 'Ultimi link salvati',
			articles: 'Articoli',
			new_article: 'Nuovo articolo',
			edit: 'Modifica {lang}',
			translate: 'Traduci in {lang}',
			editor: {
				meta_title: 'Editor | Stefano Bichicchi',
				new_title: 'NUOVO ARTICOLO',
				edit_title: 'MODIFICA ARTICOLO',
				back: 'Torna al terminale',
				draft: 'Bozza',
				published: 'Pubblicato',
				public_note: 'Le bozze non compaiono sul sito, ma il repository su GitHub è pubblico.',
				title: 'Titolo',
				description: 'Descrizione',
				date: 'Data',
				tags: 'Tag, separati da virgole',
				language: 'Lingua',
				slug: 'Indirizzo della pagina',
				slug_hint:
					'Solo lettere minuscole, numeri e trattini. Dopo il primo salvataggio non cambia.',
				body: 'Testo in Markdown',
				image: 'Aggiungi immagine',
				image_hint:
					"JPEG, PNG o WebP. Va dove si trova il cursore, ridotta a 1920 pixel e senza dati sulla posizione. Entra nel repository quando salvi l'articolo. Se la togli dal testo e salvi, viene eliminata.",
				image_alt: "Descrizione dell'immagine",
				uploading: 'Caricamento immagine in corso…',
				uploaded: "Immagine inserita. Scrivi la descrizione, poi salva l'articolo.",
				preview: 'Anteprima',
				save_draft: 'Salva bozza',
				publish: 'Pubblica',
				update: 'Aggiorna',
				unpublish: 'Riporta in bozza',
				delete: 'Elimina articolo',
				delete_confirm:
					'Eliminare la versione {lang} di questo articolo e le immagini che nessun altro articolo usa?',
				delete_yes: 'Elimina',
				delete_no: 'Annulla',
				leave: 'Modifiche non salvate',
				leave_confirm: 'Se esci ora, perdi le modifiche a questo articolo.',
				leave_yes: 'Esci senza salvare',
				leave_no: 'Continua a scrivere',
				deleting: 'Eliminazione in corso…',
				saving: 'Salvataggio in corso…',
				saved_draft: 'Bozza salvata nel repository.',
				saved_published: 'Articolo salvato. Sarà sul sito alla fine del deploy di Vercel.',
				no_js: "L'editor richiede JavaScript.",
				errors: {
					unauthorized: 'Sessione scaduta. Copia il testo, accedi di nuovo e riprova.',
					unconfigured: "L'editor non è configurato: manca GITHUB_EDITOR_TOKEN.",
					invalid: 'Campi non validi. Controlla titolo, descrizione, data e indirizzo.',
					upload: 'Immagine non leggibile o troppo pesante. Usa un file JPEG, PNG o WebP.',
					image:
						'Le immagini con percorso relativo bloccano il deploy. Usa un percorso che inizia con /.',
					conflict:
						"Questo articolo esiste già o è cambiato su GitHub. Copia il testo, riapri l'articolo e riprova.",
					forbidden: 'GitHub ha rifiutato il token. Controlla scadenza e permessi.',
					failed: 'Operazione non riuscita. Il testo è ancora qui: riprova.'
				}
			},
			book_editor: {
				add: 'Aggiungi libro',
				public_note: 'Ogni modifica compare sul sito alla fine del deploy di Vercel.',
				no_js: 'La gestione dei libri richiede JavaScript.',
				read: 'Letti',
				search: 'Cerca per titolo o autore',
				year: 'Anno',
				all: 'Tutti',
				undated: 'Senza data',
				finish: 'Segna come letto',
				edit: 'Modifica',
				delete: 'Elimina',
				add_title: 'AGGIUNGI LIBRO',
				edit_title: 'MODIFICA LIBRO',
				title: 'Titolo',
				author: 'Autore',
				author_hint: 'Se sono più di uno, separali con una virgola.',
				state: 'Stato',
				state_reading: 'In lettura',
				state_read: 'Letto',
				year_read: 'Anno di lettura',
				year_hint: 'Lascia vuoto se non lo ricordi.',
				isbn_hint: 'Serve a trovare la copertina.',
				cover: 'Indirizzo della copertina',
				cover_hint: 'Facoltativo: usalo se la copertina manca. Siti ammessi: {hosts}.',
				save: 'Salva',
				cancel: 'Annulla',
				delete_title: 'Elimina libro',
				delete_confirm: 'Eliminare «{title}»? Sparisce anche dal sito.',
				status: {
					saving: 'Salvataggio in corso…',
					saved: 'Libro salvato. Sarà sul sito alla fine del deploy di Vercel.',
					deleted: 'Libro eliminato. Sparirà dal sito alla fine del deploy di Vercel.'
				},
				errors: {
					unauthorized: 'Sessione scaduta. Accedi di nuovo e riprova.',
					unconfigured: 'I libri sono in sola lettura: manca GITHUB_EDITOR_TOKEN.',
					invalid: 'Dati non validi. Controlla il titolo.',
					isbn: 'ISBN non valido. Controlla le cifre o lascia vuoto il campo.',
					year: 'Anno non valido. Usa un anno tra il 1900 e quello attuale.',
					cover: 'Indirizzo della copertina non valido. Usa uno dei siti ammessi.',
					conflict: "L'elenco dei libri è cambiato su GitHub. Ricarica la pagina e riprova.",
					forbidden: 'GitHub ha rifiutato il token. Controlla scadenza e permessi.',
					failed: 'Operazione non riuscita. Riprova.'
				}
			},
			note: 'Nota',
			empty: 'Niente da mostrare.',
			error: 'Dati non raggiungibili. Ricarica la pagina tra qualche minuto.'
		},
		personal: {
			pretitle: 'Fuori dal codice',
			title: 'PERSONAL',
			meta_title: 'Personal | Stefano Bichicchi',
			meta_description:
				'Fotografie, pensieri e progetti personali di Stefano Bichicchi: il lato fuori dal codice di un Full Stack Developer.',
			tabs: {
				label: 'Sezioni della pagina',
				photos: 'Immagini',
				books: 'Documenti',
				blog: 'Registri',
				items: '{n} file'
			},
			photos: {
				pretitle: 'Portfolio foto',
				title: 'SCATTI',
				empty_title: 'Foto in arrivo',
				empty_text:
					'Sto selezionando gli scatti da pubblicare qui. Torna a trovarmi: questa sezione prenderà vita presto.'
			},
			books: {
				pretitle: 'Libreria',
				title: 'LIBRI LETTI',
				filter_label: 'Filtra per anno di lettura',
				filter_all: 'Tutti',
				filter_undated: 'Senza data',
				file_label: 'File dati',
				author_label: 'Autore',
				read_label: 'Letto',
				reading_title: 'In corso',
				status_label: 'Stato',
				reading_status: 'In lettura',
				empty_title: 'Scaffale vuoto — per ora',
				empty_text: 'Sto raccogliendo i libri che ho letto. Presto li troverai qui.',
				corrupt: {
					bar: 'File corrotto',
					label: 'File corrotto. Tieni premuto per decifrarlo.',
					author_label: 'Autore',
					status_label: 'Stato',
					status: 'Danneggiato',
					hint: 'Tieni premuto',
					decrypting: 'Decifratura',
					denied: 'Accesso negato',
					title: 'File recuperato',
					name_label: 'Nome',
					name: 'libri_abbandonati.dat',
					entries_label: 'Voci',
					text: 'Elenco dei libri lasciati a metà. Resta riservato, per il bene del proprietario.',
					close: 'Chiudi'
				}
			},
			blog: {
				pretitle: 'Blog',
				title: 'APPUNTI',
				empty_title: 'Nessun articolo — per ora',
				empty_text:
					'Il blog non è ancora attivo. Quando partirà, qui troverai articoli su sviluppo, tecnologia e altro.'
			}
		}
	},
	en: {
		hero: {
			greeting: 'Hi, I am',
			role: 'Full Stack Developer',
			description_pre: 'I build robust and scalable web applications. Specialized in',
			description_post: ', and modern architectures.',
			cta_projects: 'View Projects',
			cta_github: 'GitHub Profile',
			citation: 'But my friends call me Steve!'
		},
		projects: {
			pretitle: 'My works',
			title: 'PROJECTS',
			view_all: 'View all on GitHub',
			spotlight_label: 'Latest release',
			spotlight_download: 'Download',
			website: 'Website',
			spotlight_platforms: 'Available for',
			in_development: 'In development',
			categories: { desktop: 'Desktop apps', backend: 'Backend', larp: 'LARP' }
		},
		about: {
			pretitle: 'Who I am',
			title: 'ABOUT',
			p1_pre: 'I am a',
			p1_post: 'born in 1997, passionate about technology and software development.',
			p2_pre: 'I have been developing for the web for several years, specializing in backend with',
			p2_mid: 'and frontend with',
			p2_and: 'and',
			p3: 'I believe in clean code, scalable architectures, and the importance of creating software that solves real problems.',
			cta_contact: 'Contact me',
			tech_stack: 'Tech Stack'
		},
		footer: {
			description:
				'Full Stack Developer specialized in Laravel, Vue.js, and modern architectures. I build robust and scalable web solutions.',
			quick_links: 'Quick Links',
			social: 'Social',
			rights: 'All rights reserved.'
		},
		a11y: {
			skip_to_content: 'Skip to content',
			new_tab: '(opens in a new tab)',
			home: 'Home',
			open_menu: 'Open menu',
			close_menu: 'Close menu',
			menu: 'Menu',
			close: 'Close',
			status_bar: 'Status bar',
			pause_animations: 'Pause animations',
			play_animations: 'Resume animations',
			animations_label: 'Animations',
			joke_of_the_day: 'Joke of the day',
			github_stars: 'GitHub stars',
			language: 'Language',
			switch_language: 'Italiano'
		},
		console: {
			title: '// CONNECTION DETECTED',
			lines: [
				'Poking around the code is allowed.',
				'There is a damaged file among the Documents. Hold it down.'
			]
		},
		nav: {
			projects: 'Projects',
			library: 'Library',
			about: 'About',
			personal: 'Personal',
			terminal: 'Terminal',
			github: 'GitHub'
		},
		library: {
			meta_title: 'Library | Stefano Bichicchi',
			meta_description: 'Articles, saved links and projects that inspire Stefano Bichicchi.',
			title: 'LIBRARY',
			articles: 'Articles',
			links: 'Saved links',
			inspirations: 'Inspirations',
			article: 'Article',
			link: 'Link',
			inspiration: 'Project',
			read: 'Read',
			visit: 'Open the link',
			visit_repo: 'Open on GitHub',
			inspirations_intro:
				'A curated collection of tools, libraries, and projects I find interesting or use daily.',
			empty_articles: 'No articles yet.',
			empty_links: 'No saved links yet.',
			links_error: 'The saved links cannot be reached. Try again in a few minutes.',
			empty_inspirations: 'No projects yet.',
			inspirations_error: 'The projects on GitHub cannot be reached. Try again in a few minutes.',
			search: {
				label: 'Search the library',
				placeholder: 'Search title, topic, author',
				none: 'No results',
				one: '1 result',
				many: '{n} results'
			},
			view_list: 'List',
			view_3d: 'Enter 3D',
			previous: 'Previous volume',
			next: 'Next volume',
			close: 'Close the card',
			selected: 'Selected volume',
			hint_mouse: 'Drag to look around. Wheel or WASD to move. Click a volume.',
			hint_touch: 'Swipe up or down to walk, sideways to turn. Tap a volume.',
			cat: {
				kind: 'Not in the catalogue',
				title: 'Cat',
				notes: [
					{
						meta: 'Sighting 1 of 3',
						text: 'Nobody remembers filing it. It sleeps here because data is warm.'
					},
					{
						meta: 'Sighting 2 of 3',
						text: 'The same cat. It moved as soon as you looked away.'
					},
					{
						meta: 'Sighting 3 of 3',
						text: 'It has run out of hiding places. It is deciding whether to trust you.'
					},
					{
						meta: 'Resident',
						text: 'It has adopted you. From now on it waits for you at the entrance.'
					}
				]
			},
			back: 'Back to the library',
			other_language: 'This article is only available in Italian.',
			issues: {
				webgl:
					'The browser does not offer WebGL 2, which the 3D view needs. Turn on graphics acceleration in the browser settings, then restart it.',
				privacy:
					'A privacy protection of the browser blocks the 3D view. Turn it off for this site, then reload the page.',
				error: 'The 3D view did not start. Press "Enter 3D" to try again.',
				script: 'The 3D view needs JavaScript.'
			}
		},
		dialog: {
			incoming: 'Incoming message',
			select: 'Select',
			close: 'Cancel'
		},
		terminal: {
			meta_title: 'Terminal | Stefano Bichicchi',
			meta_description: 'Restricted area.',
			title: 'TERMINAL',
			restricted: 'Restricted access',
			personal: 'Personal terminal',
			login: 'Sign in with GitHub',
			logout: 'Sign out',
			errors: {
				denied: 'This GitHub account is not authorized.',
				failed: 'Sign-in failed. Try again.',
				unconfigured: 'Sign-in is not configured in this environment.'
			},
			updated: 'Updated at {time}',
			projects: 'Projects',
			pull_requests: 'Open PRs',
			issues: 'Open issues',
			commits: 'Latest commits',
			books: 'Books',
			reading: 'Reading now',
			read_in: 'Read in {year}',
			links: 'To read',
			latest_links: 'Latest saved links',
			articles: 'Articles',
			new_article: 'New article',
			edit: 'Edit {lang}',
			translate: 'Translate to {lang}',
			editor: {
				meta_title: 'Editor | Stefano Bichicchi',
				new_title: 'NEW ARTICLE',
				edit_title: 'EDIT ARTICLE',
				back: 'Back to the terminal',
				draft: 'Draft',
				published: 'Published',
				public_note: 'Drafts are not on the site, but the GitHub repository is public.',
				title: 'Title',
				description: 'Description',
				date: 'Date',
				tags: 'Tags, separated by commas',
				language: 'Language',
				slug: 'Page address',
				slug_hint: 'Lowercase letters, numbers and hyphens only. Fixed after the first save.',
				body: 'Markdown text',
				image: 'Add an image',
				image_hint:
					'JPEG, PNG or WebP. It goes where the cursor is, reduced to 1920 pixels and without location data. It enters the repository when you save the article. Remove it from the text and save to delete it.',
				image_alt: 'Image description',
				uploading: 'Uploading the image…',
				uploaded: 'Image added. Write its description, then save the article.',
				preview: 'Preview',
				save_draft: 'Save draft',
				publish: 'Publish',
				update: 'Update',
				unpublish: 'Back to draft',
				delete: 'Delete article',
				delete_confirm:
					'Delete the {lang} version of this article and the images that no other article uses?',
				delete_yes: 'Delete',
				delete_no: 'Cancel',
				leave: 'Unsaved changes',
				leave_confirm: 'If you leave now, you lose the changes to this article.',
				leave_yes: 'Leave without saving',
				leave_no: 'Keep writing',
				deleting: 'Deleting…',
				saving: 'Saving…',
				saved_draft: 'Draft saved in the repository.',
				saved_published: 'Article saved. It will be on the site when the Vercel deploy ends.',
				no_js: 'The editor needs JavaScript.',
				errors: {
					unauthorized: 'Session expired. Copy the text, sign in again and retry.',
					unconfigured: 'The editor is not configured: GITHUB_EDITOR_TOKEN is missing.',
					invalid: 'Some fields are not valid. Check title, description, date and address.',
					upload: 'Image not readable or too large. Use a JPEG, PNG or WebP file.',
					image: 'Images with a relative path break the deploy. Use a path that starts with /.',
					conflict:
						'This article already exists or has changed on GitHub. Copy the text, reopen the article and retry.',
					forbidden: 'GitHub refused the token. Check its expiry date and permissions.',
					failed: 'Something went wrong. The text is still here: try again.'
				}
			},
			book_editor: {
				add: 'Add a book',
				public_note: 'Each change is on the site when the Vercel deploy ends.',
				no_js: 'Managing the books needs JavaScript.',
				read: 'Read',
				search: 'Search by title or author',
				year: 'Year',
				all: 'All',
				undated: 'Undated',
				finish: 'Mark as read',
				edit: 'Edit',
				delete: 'Delete',
				add_title: 'ADD A BOOK',
				edit_title: 'EDIT BOOK',
				title: 'Title',
				author: 'Author',
				author_hint: 'If there is more than one, separate them with a comma.',
				state: 'Status',
				state_reading: 'Reading',
				state_read: 'Read',
				year_read: 'Year read',
				year_hint: "Leave it empty if you don't remember.",
				isbn_hint: 'Used to find the cover.',
				cover: 'Cover address',
				cover_hint: 'Optional: use it if the cover is missing. Allowed sites: {hosts}.',
				save: 'Save',
				cancel: 'Cancel',
				delete_title: 'Delete book',
				delete_confirm: 'Delete “{title}”? It disappears from the site too.',
				status: {
					saving: 'Saving…',
					saved: 'Book saved. It will be on the site when the Vercel deploy ends.',
					deleted: 'Book deleted. It will leave the site when the Vercel deploy ends.'
				},
				errors: {
					unauthorized: 'Session expired. Sign in again and retry.',
					unconfigured: 'The books are read-only: GITHUB_EDITOR_TOKEN is missing.',
					invalid: 'Some data is not valid. Check the title.',
					isbn: 'ISBN not valid. Check the digits or leave the field empty.',
					year: 'Year not valid. Use a year between 1900 and the current one.',
					cover: 'Cover address not valid. Use one of the allowed sites.',
					conflict: 'The book list has changed on GitHub. Reload the page and retry.',
					forbidden: 'GitHub refused the token. Check its expiry date and permissions.',
					failed: 'Something went wrong. Try again.'
				}
			},
			note: 'Note',
			empty: 'Nothing to show.',
			error: 'Data unavailable. Reload the page in a few minutes.'
		},
		personal: {
			pretitle: 'Beyond the code',
			title: 'PERSONAL',
			meta_title: 'Personal | Stefano Bichicchi',
			meta_description:
				'Photographs, thoughts, and personal projects by Stefano Bichicchi: the beyond-the-code side of a Full Stack Developer.',
			tabs: {
				label: 'Page sections',
				photos: 'Images',
				books: 'Documents',
				blog: 'Logs',
				items: '{n} files'
			},
			photos: {
				pretitle: 'Photo portfolio',
				title: 'SHOTS',
				empty_title: 'Photos coming soon',
				empty_text:
					"I'm selecting the shots to publish here. Check back soon: this section will come to life shortly."
			},
			books: {
				pretitle: 'Library',
				title: 'BOOKS READ',
				filter_label: 'Filter by year read',
				filter_all: 'All',
				filter_undated: 'Undated',
				file_label: 'Data file',
				author_label: 'Author',
				read_label: 'Read',
				reading_title: 'In progress',
				status_label: 'Status',
				reading_status: 'Reading',
				empty_title: 'Empty shelf — for now',
				empty_text: "I'm collecting the books I've read. You'll find them here soon.",
				corrupt: {
					bar: 'Corrupted file',
					label: 'Corrupted file. Press and hold to decrypt it.',
					author_label: 'Author',
					status_label: 'Status',
					status: 'Damaged',
					hint: 'Press and hold',
					decrypting: 'Decrypting',
					denied: 'Access denied',
					title: 'File recovered',
					name_label: 'Name',
					name: 'abandoned_books.dat',
					entries_label: 'Entries',
					text: "A list of the books I gave up halfway. It stays classified, for its owner's sake.",
					close: 'Close'
				}
			},
			blog: {
				pretitle: 'Blog',
				title: 'NOTES',
				empty_title: 'No articles — yet',
				empty_text:
					"The blog isn't live yet. Once it is, you'll find articles about development, technology, and more here."
			}
		}
	}
};
