/** Raindrop.io collection published on the shelves of /library. Its subcollections are left out. */
const COLLECTION = 'Interesting';

/** Newest links shown: 8 full bays of shelves, within one page of the API (50 at most). */
const MAX_LINKS = 48;

const API = 'https://api.raindrop.io/rest/v1';

export interface SavedLink {
	id: number;
	title: string;
	url: string;
	date: Date;
	/** Description of the page. The private `note` is only in `ReadingLink`. */
	excerpt: string;
}

/** Saved link with its private note: only for the pages behind the login. */
export interface ReadingLink extends SavedLink {
	note: string;
}

interface RaindropCollection {
	_id: number;
	title: string;
}

interface Raindrop {
	_id: number;
	title: string;
	link: string;
	created: string;
	excerpt?: string;
	note?: string;
}

const getItems = async <T>(path: string, token: string): Promise<T[]> => {
	const response = await fetch(`${API}${path}`, {
		headers: { Authorization: `Bearer ${token}` },
		signal: AbortSignal.timeout(8000)
	});
	if (!response.ok) throw new Error(`${path}: ${response.status} ${response.statusText}`);
	const { items } = (await response.json()) as { items?: T[] };
	if (!items) throw new Error(`${path}: unexpected response`);
	return items;
};

const findCollection = async (token: string) => {
	const wanted = COLLECTION.toLowerCase();
	// "childrens" is the actual name of the endpoint
	for (const path of ['/collections', '/collections/childrens']) {
		const found = (await getItems<RaindropCollection>(path, token)).find(
			({ title }) => title.trim().toLowerCase() === wanted
		);
		if (found) return found._id;
	}
	throw new Error(`collection "${COLLECTION}" not found`);
};

const getRaindrops = async (token: string, limit: number): Promise<Raindrop[]> => {
	const id = await findCollection(token);
	const raindrops = await getItems<Raindrop>(
		`/raindrops/${id}?sort=-created&perpage=${limit}`,
		token
	);
	return raindrops.filter(
		({ link }) => URL.canParse(link) && /^https?:$/.test(new URL(link).protocol)
	);
};

const toLink = (raindrop: Raindrop): SavedLink => ({
	id: raindrop._id,
	title: raindrop.title || raindrop.link,
	url: raindrop.link,
	date: new Date(raindrop.created),
	excerpt: raindrop.excerpt ?? ''
});

/** Links for the public pages, newest first; null when Raindrop.io can't be read. */
export const getLinks = async (): Promise<SavedLink[] | null> => {
	const token = import.meta.env.RAINDROP_TOKEN as string | undefined;
	if (!token) {
		console.error('RAINDROP_TOKEN not found in environment variables');
		return [];
	}
	try {
		return (await getRaindrops(token, MAX_LINKS)).map(toLink);
	} catch (error) {
		console.error('Error fetching Raindrop.io links:', error);
		return null;
	}
};

/** Newest links with their private notes; null when Raindrop.io can't be read. */
export const getReadingList = async (limit: number): Promise<ReadingLink[] | null> => {
	const token = import.meta.env.RAINDROP_TOKEN as string | undefined;
	if (!token) return null;
	try {
		return (await getRaindrops(token, limit)).map((raindrop) => ({
			...toLink(raindrop),
			note: raindrop.note ?? ''
		}));
	} catch (error) {
		console.error('Error fetching the Raindrop.io reading list:', error);
		return null;
	}
};
