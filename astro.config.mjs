// @ts-check
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { coverHosts } from './src/data/cover-hosts.mjs';

export default defineConfig({
	site: 'https://ehystiv.dev',
	output: 'server',
	adapter: vercel({
		isr: {
			expiration: 60 * 60 * 6,
			// Behind the login: never cached. Any new private route must match here
			exclude: [/^\/(en\/)?terminal(\/|$)/, /^\/api\//]
		}
	}),
	i18n: {
		defaultLocale: 'it',
		locales: ['it', 'en'],
		routing: {
			prefixDefaultLocale: false
		}
	},
	image: {
		remotePatterns: coverHosts.map((hostname) => ({ protocol: 'https', hostname }))
	},
	redirects: {
		'/it': '/'
	},
	vite: {
		plugins: [tailwindcss()]
	}
});
