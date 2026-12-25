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

Articles can also be written online, in the editor of the private terminal (see below).

They appear in the 3D library at `/library`, linked from the menu. Search engines are told not to index it.

## Private terminal

`/terminal` is a private dashboard, open only to the GitHub account whose id is `OWNER_ID` in `src/lib/auth.ts`. To enable the login:

1. Create an [OAuth app on GitHub](https://github.com/settings/applications/new) with callback URL `https://ehystiv.dev/api/auth/callback`.
2. Set `GITHUB_OAUTH_CLIENT_ID` and `GITHUB_OAUTH_CLIENT_SECRET` on Vercel, for Production only.
3. Deploy again.

For local development use a second OAuth app, with callback URL `http://localhost:4321/api/auth/callback`.

### Article editor

`/terminal/editor` writes the articles from the browser. Every save is a commit on `main`, so it starts a deploy. Drafts stay off the site but are visible in this repository. Images go to `public/blog/`, in the same commit as the article. To enable it:

1. Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) for this repository only, with the "Contents" permission set to "Read and write".
2. Set it on Vercel as `GITHUB_EDITOR_TOKEN`, for Production only.
3. Deploy again.

This repository is public: never put private data in it, not even for the terminal.

## Environment variables

Copy `.env.example` (or create `.env`) with:

| Variable                     | Required | Purpose                                        |
| ---------------------------- | -------- | ---------------------------------------------- |
| `API_TOKEN`                  | Yes      | api-ninjas.com key for the joke of the day     |
| `GITHUB_TOKEN`               | No       | raises GitHub API rate limit for stars         |
| `GITHUB_EDITOR_TOKEN`        | No       | saves the articles written in /terminal        |
| `RAINDROP_TOKEN`             | No       | Raindrop.io test token for the saved links     |
| `GITHUB_OAUTH_CLIENT_ID`     | No       | OAuth app for the login of /terminal           |
| `GITHUB_OAUTH_CLIENT_SECRET` | No       | secret of that app; it also signs the sessions |
