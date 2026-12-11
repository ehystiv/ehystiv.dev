// @ts-check
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: 'https://ehystiv.dev',
	output: 'server',
	adapter: vercel({
		isr: {
			expiration: 60 * 60 * 6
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
		// Book covers (src/components/BooksSection.astro): Open Library redirects to archive.org
		remotePatterns: [
			{ protocol: 'https', hostname: 'covers.openlibrary.org' },
			{ protocol: 'https', hostname: '**.archive.org' }
		]
	},
	redirects: {
		'/it': '/'
	},
	vite: {
		plugins: [tailwindcss()]
	}
});
