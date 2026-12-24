export interface SkillGroup {
	category: string;
	items: string[];
}

export const skillGroups: SkillGroup[] = [
	{ category: 'Backend', items: ['PHP', 'Laravel', 'NestJS', 'Node.js', 'Python'] },
	{ category: 'Frontend', items: ['Vue.js', 'Svelte', 'React', 'TypeScript', 'Tailwind'] },
	{ category: 'DevOps', items: ['AWS', 'Docker', 'Terraform', 'CI/CD', 'Linux'] },
	{ category: 'Database', items: ['MySQL', 'PostgreSQL', 'Redis', 'MongoDB'] },
	{ category: 'AI', items: ['Claude Code', 'Codex', 'OpenCode', 'Copilot'] }
];
