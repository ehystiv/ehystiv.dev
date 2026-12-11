export interface Project {
	name: string;
	slug: string;
	description: {
		it: string;
		en: string;
	};
	longDescription: {
		it: string;
		en: string;
	};
	language: string;
	topics: string[];
	githubUrl: string;
	homepage?: string;
	featured: boolean;
	// Not released yet: shows an "in development" tag on the card
	inDevelopment?: boolean;
	// Rendered as the large card above the grid, with live release/stars data
	spotlight?: {
		repo: string;
		platforms: string[];
	};
}

export const projects: Project[] = [
	{
		name: 'git-sea',
		slug: 'git-sea',
		description: {
			it: 'Visualizzatore veloce e read-only della history Git',
			en: 'Fast, read-only Git history viewer'
		},
		longDescription: {
			it: "Un'app desktop per esplorare la history Git come un canvas di nodi: dove vanno i branch, come si uniscono e com'è fatto l'albero dei commit. Il layout del grafo gira in Rust con gitoxide e arriva alla UI a blocchi: su nodejs/node (~49k commit) le prime righe compaiono in ~300 ms. Diff con syntax highlighting, tab multiple, aggiornamento live e navigazione da tastiera.",
			en: 'A desktop app to explore Git history as a node canvas: where branches go, how they merge and what the commit tree looks like. The graph layout runs in Rust with gitoxide and streams to the UI in chunks: on nodejs/node (~49k commits) the first rows appear in ~300 ms. Syntax-highlighted diffs, multiple tabs, live reload and keyboard-first navigation.'
		},
		language: 'Rust',
		topics: ['Tauri', 'Rust', 'gitoxide', 'React', 'Desktop App'],
		githubUrl: 'https://github.com/ehystiv/git-sea',
		homepage: 'https://git-sea.ehystiv.dev/',
		featured: true,
		spotlight: {
			repo: 'ehystiv/git-sea',
			platforms: ['macOS', 'Linux', 'Windows']
		}
	},
	{
		name: 'Taleward',
		slug: 'taleward',
		description: {
			it: 'Gestore di campagne offline per master di GdR',
			en: 'Offline campaign manager for tabletop RPG game masters'
		},
		longDescription: {
			it: "Un'app desktop per preparare e giocare campagne di GdR da tavolo, tutta offline. Missioni, fazioni, PNG, luoghi e oggetti collegati tra loro, editor di sistemi di gioco, calendario e diario. Mappe con griglia, token e nebbia, più una seconda finestra per i giocatori che mostra solo ciò che il master rivela.",
			en: 'A desktop app to prepare and run tabletop RPG campaigns, fully offline. Linked quests, factions, NPCs, places and items, a game system editor, calendar and journal. Maps with grid, tokens and fog, plus a second window for the players that shows only what the GM reveals.'
		},
		language: 'TypeScript',
		topics: ['Tauri', 'React', 'Rust', 'SQLite', 'Desktop App'],
		githubUrl: 'https://github.com/ehystiv/Taleward',
		homepage: 'https://taleward.ehystiv.dev/',
		featured: true,
		inDevelopment: true
	},
	{
		name: 'ServRepoMaker',
		slug: 'servrepomaker',
		description: {
			it: 'Laravel package per generare classi Service e Repository',
			en: 'Laravel package to generate Service and Repository classes'
		},
		longDescription: {
			it: 'Un package Laravel che automatizza la creazione di classi Service e Repository, seguendo il pattern architetturale per separare la logica di business dalla persistenza dei dati. Installabile via Composer.',
			en: 'A Laravel package that automates the creation of Service and Repository classes, following the architectural pattern to separate business logic from data persistence. Installable via Composer.'
		},
		language: 'PHP',
		topics: ['Laravel', 'Package', 'Repository Pattern', 'Service Pattern'],
		githubUrl: 'https://github.com/ehystiv/ServRepoMaker',
		homepage: 'https://packagist.org/packages/ehystiv/servrepomaker',
		featured: true
	},
	{
		name: 'sIDP',
		slug: 'sidp',
		description: {
			it: "Identity Provider leggero e pronto all'uso",
			en: 'Lightweight and ready-to-use Identity Provider'
		},
		longDescription: {
			it: 'SimpleIDP (sIDP) è un Identity Provider minimale costruito con NestJS. Fornisce funzionalità di autenticazione, autorizzazione e gestione utenti out-of-the-box. Ideale per progetti che necessitano di un sistema di autenticazione semplice ma robusto.',
			en: 'SimpleIDP (sIDP) is a minimal Identity Provider built with NestJS. It provides authentication, authorization, and user management features out-of-the-box. Ideal for projects needing a simple but robust authentication system.'
		},
		language: 'TypeScript',
		topics: ['NestJS', 'Authentication', 'Authorization', 'IDP', 'User Management'],
		githubUrl: 'https://github.com/ehystiv/sIDP',
		featured: true
	},
	{
		name: 'BestCharacterAssigner',
		slug: 'best-character-assigner',
		description: {
			it: 'Sistema intelligente di assegnazione personaggi',
			en: 'Intelligent character assignment system'
		},
		longDescription: {
			it: "Un sistema per l'assegnazione ottimale di personaggi a persone, utilizzando strategie avanzate e algoritmi per massimizzare la soddisfazione globale. Perfetto per giochi di ruolo, LARP ed eventi.",
			en: 'A system for optimal assignment of characters to people, using advanced strategies and algorithms to maximize global satisfaction. Perfect for role-playing games, LARP, and events.'
		},
		language: 'Python',
		topics: ['Algorithms', 'Optimization', 'Assignment Problem'],
		githubUrl: 'https://github.com/ehystiv/BestCharacterAssigner',
		featured: true
	},
	{
		name: 'FulcronGRV',
		slug: 'fulcrongrv',
		description: {
			it: 'Sito web per associazione LARP',
			en: 'Website for LARP association'
		},
		longDescription: {
			it: 'Sito web completo per l\'associazione di gioco di ruolo dal vivo "FulcronGRV". Sviluppato con Nuxt.js e Vuetify, include gestione eventi, informazioni sull\'associazione e sistema di iscrizione.',
			en: 'Complete website for the live action role-playing game association "FulcronGRV". Developed with Nuxt.js and Vuetify, it includes event management, association information, and registration system.'
		},
		language: 'Vue',
		topics: ['Nuxt.js', 'Vuetify', 'LARP', 'Web App'],
		githubUrl: 'https://github.com/ehystiv/FulcronGRV-website',
		featured: true
	}
];

export const languageColors: Record<string, string> = {
	PHP: '#777BB4',
	TypeScript: '#3178C6',
	Python: '#3776AB',
	Vue: '#4FC08D',
	JavaScript: '#F7DF1E',
	Svelte: '#FF3E00',
	Rust: '#DEA584'
};
