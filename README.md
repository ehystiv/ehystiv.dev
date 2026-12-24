# ehystiv.dev

Personal website of Stefano Bichicchi, built with [Astro](https://astro.build), TypeScript and Tailwind CSS v4. Deployed on Vercel.

## Developing

Once you've installed dependencies with `npm install`, start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of the app:

```sh
npm run build
```

The build output is generated for Vercel (`.vercel/output/`) via `@astrojs/vercel`, with ISR enabled. To preview the production behavior locally, use the [Vercel CLI](https://vercel.com/docs/cli): `vercel dev`.

## Articles and saved links

- Article: add `src/content/blog/it/{slug}.md` (and `src/content/blog/en/{slug}.md` for the translation).
- Saved link: add it to the "Interesting" collection on [Raindrop.io](https://raindrop.io). It shows up within about 6 hours, without a deploy. The page shows the 48 newest links; subcollections and private notes are left out.
- `draft: true` keeps an article off the public site; it still shows locally and on Vercel previews.
- Inspiration: star a repository on GitHub. The page shows all the public ones, refreshed like the links.

They appear in the 3D library at `/library`, linked from the menu. Search engines are told not to index it.

## Environment variables

Copy `.env.example` (or create `.env`) with:

| Variable         | Required | Purpose                                    |
| ---------------- | -------- | ------------------------------------------ |
| `API_TOKEN`      | Yes      | api-ninjas.com key for the joke of the day |
| `GITHUB_TOKEN`   | No       | raises GitHub API rate limit for stars     |
| `RAINDROP_TOKEN` | No       | Raindrop.io test token for the saved links |
