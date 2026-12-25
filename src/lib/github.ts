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

export interface Activity {
	title: string;
	url: string;
	repo: string;
	date: Date;
}

/** First results of a search and how many there are in all. */
export interface ActivityList {
	total: number;
	items: Activity[];
}

interface GitHubIssue {
	title: string;
	html_url: string;
	repository_url: string;
	updated_at: string;
}

interface GitHubCommit {
	html_url: string;
	repository: { name: string };
	commit: { message: string; author: { date: string } };
}

const search = async <T>(kind: 'issues' | 'commits', params: Record<string, string>) => {
	const response = await fetch(
		`https://api.github.com/search/${kind}?${new URLSearchParams(params)}`,
		{ headers: githubHeaders, signal: AbortSignal.timeout(8000) }
	);
	if (!response.ok) throw new Error(`${kind}: ${response.status} ${response.statusText}`);
	return (await response.json()) as { total_count: number; items: T[] };
};

/** Open issues or pull requests of my repositories, last updated first; null on failure. */
export const getOpen = async (
	type: 'issue' | 'pr',
	limit: number
): Promise<ActivityList | null> => {
	try {
		const { total_count: total, items } = await search<GitHubIssue>('issues', {
			q: `user:${USER} is:open is:${type} archived:false`,
			sort: 'updated',
			per_page: String(limit)
		});
		return {
			total,
			items: items.map((item) => ({
				title: item.title,
				url: item.html_url,
				repo: item.repository_url.split('/').at(-1) ?? '',
				date: new Date(item.updated_at)
			}))
		};
	} catch (error) {
		console.error(`Error fetching open GitHub ${type}s:`, error);
		return null;
	}
};

/** My latest commits on the default branches of my repositories; null on failure. */
export const getCommits = async (limit: number): Promise<Activity[] | null> => {
	try {
		const { items } = await search<GitHubCommit>('commits', {
			q: `user:${USER} author:${USER}`,
			sort: 'author-date',
			per_page: String(limit)
		});
		return items.map(({ html_url, repository, commit }) => ({
			title: commit.message.split('\n')[0],
			url: html_url,
			repo: repository.name,
			date: new Date(commit.author.date)
		}));
	} catch (error) {
		console.error('Error fetching GitHub commits:', error);
		return null;
	}
};
