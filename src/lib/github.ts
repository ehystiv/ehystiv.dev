const USER = 'ehystiv';

/** Largest page allowed by the API. */
const PER_PAGE = 100;

/** The token is optional: it raises the rate limit. */
const token = import.meta.env.GITHUB_TOKEN as string | undefined;

export const githubHeaders: Record<string, string> = {
	'User-Agent': 'ehystiv.dev',
	'X-GitHub-Api-Version': '2022-11-28',
	...(token && { Authorization: `Bearer ${token}` })
};

export interface Inspiration {
	id: number;
	name: string;
	owner: string;
	url: string;
	description: string;
	topics: string[];
}

interface GitHubRepo {
	id: number;
	name: string;
	owner: { login: string };
	html_url: string;
	description: string | null;
	topics?: string[];
	private: boolean;
}

const getStars = async (page: number): Promise<GitHubRepo[]> => {
	const response = await fetch(
		`https://api.github.com/users/${USER}/starred?sort=created&direction=desc&per_page=${PER_PAGE}&page=${page}`,
		{ headers: githubHeaders, signal: AbortSignal.timeout(8000) }
	);
	if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
	return response.json();
};

/** All the starred repositories, newest star first; null when GitHub can't be read. */
export const getInspirations = async (): Promise<Inspiration[] | null> => {
	try {
		const repos: GitHubRepo[] = [];
		for (let page = 1; ; page++) {
			const stars = await getStars(page);
			repos.push(...stars);
			if (stars.length < PER_PAGE) break;
		}
		return repos
			.filter((repo) => !repo.private)
			.map((repo) => ({
				id: repo.id,
				name: repo.name,
				owner: repo.owner.login,
				url: repo.html_url,
				description: repo.description ?? '',
				topics: (repo.topics ?? []).slice(0, 5)
			}));
	} catch (error) {
		console.error('Error fetching GitHub stars:', error);
		return null;
	}
};
