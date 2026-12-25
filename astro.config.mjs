// @ts-check
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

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
		// Book covers (src/components/BooksSection.astro): coverUrl hosts from the book
		// tracker export or added by hand (www.ibs.it), plus Open Library (which redirects
		// to archive.org)
		remotePatterns: [
			{ protocol: 'https', hostname: 'books.google.com' },
			{ protocol: 'https', hostname: 'i.gr-assets.com' },
			{ protocol: 'https', hostname: 'images.isbndb.com' },
			{ protocol: 'https', hostname: 'www.ibs.it' },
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
