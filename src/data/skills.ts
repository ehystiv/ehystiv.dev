export interface Skill {
	name: string;
	/** 0-100, steps of 5 or 10 read best: one box lights up every 10 levels */
	level: number;
}

export interface SkillGroup {
	category: string;
	items: Skill[];
}

// TODO: provisional levels, waiting for the real ones. Do not merge with these values.
export const skillGroups: SkillGroup[] = [
	{
		category: 'Backend',
		items: [
			{ name: 'PHP', level: 80 },
			{ name: 'Laravel', level: 80 },
			{ name: 'NestJS', level: 60 },
			{ name: 'Node.js', level: 70 },
			{ name: 'Python', level: 50 }
		]
	},
	{
		category: 'Frontend',
		items: [
			{ name: 'Vue.js', level: 80 },
			{ name: 'Svelte', level: 70 },
			{ name: 'React', level: 50 },
			{ name: 'TypeScript', level: 70 },
			{ name: 'Tailwind', level: 70 }
		]
	},
	{
		category: 'DevOps',
		items: [
			{ name: 'AWS', level: 50 },
			{ name: 'Docker', level: 70 },
			{ name: 'Terraform', level: 40 },
			{ name: 'CI/CD', level: 60 },
			{ name: 'Linux', level: 60 }
		]
	},
	{
		category: 'Database',
		items: [
			{ name: 'MySQL', level: 70 },
			{ name: 'PostgreSQL', level: 70 },
			{ name: 'Redis', level: 50 },
			{ name: 'MongoDB', level: 40 }
		]
	},
	{
		category: 'AI',
		items: [
			{ name: 'Claude Code', level: 80 },
			{ name: 'Codex', level: 50 },
			{ name: 'OpenCode', level: 50 },
			{ name: 'Copilot', level: 60 }
		]
	}
];
