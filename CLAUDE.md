# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # start dev server
npm run build        # production build (outputs .vercel/output/ for Vercel)
npm run preview      # NOT supported by the Vercel adapter — use `vercel dev` instead
npm run check        # astro check (TypeScript + .astro diagnostics)
npm run lint         # prettier + eslint check
npm run format       # auto-format with prettier
```

## Architecture

**Stack:** Astro (SSR, `output: 'server'`) + TypeScript + Tailwind CSS v4, deployed on Vercel via `@astrojs/vercel` with ISR (6-hour cache, `isr.expiration` in `astro.config.mjs`). No client-side framework: the page ships zero JS by default; the few interactions are vanilla TypeScript `<script>` blocks bundled by Astro. The only client dependency is `three`, loaded on demand by `/library`.

### Routing & i18n

Native Astro i18n (`i18n` key in `astro.config.mjs`): `defaultLocale: 'it'`, locales `['it', 'en']`, `prefixDefaultLocale: false`. This requires one physical page per locale:

- `src/pages/index.astro` → `/` (Italian)
- `src/pages/en/index.astro` → `/en` (English)
- `src/pages/personal.astro` → `/personal` (Italian)
- `src/pages/en/personal.astro` → `/en/personal` (English)
- `src/pages/library/` and `src/pages/en/library/` → `/library`, `/library/{slug}` and the English counterparts

All pages are thin wrappers rendering a shared component (`src/components/HomePage.astro`, `src/components/PersonalPage.astro`), which reads the active locale from `Astro.currentLocale` and passes it down to the layout and components as a prop. `/it` 301-redirects to `/` via the `redirects` config.

In `Header.astro`, in-page anchors are home-relative (`${homeHref}#projects`) so they also work from secondary pages, and the language switcher derives the counterpart URL from `Astro.url.pathname` (stays on the current page when switching language).

All UI strings live in `src/i18n/translations.ts` as a typed `translations` object keyed by locale. Components receive a `locale: Locale` prop and index into that object.

### Server-side data

Fetches run in the frontmatter of `HomePage.astro` (server-side, re-executed on each ISR regeneration), in parallel via `Promise.all`:

- **Joke of the day** — `api.api-ninjas.com/v1/jokeoftheday`, requires `API_TOKEN` env var.
- **Spotlight project** — latest release and stars of the project marked `spotlight` in `src/data/projects.ts`, from the public GitHub API; optional `GITHUB_TOKEN` env var raises the rate limit (`githubHeaders` in `src/lib/github.ts`).

Env vars are read with `import.meta.env.*` (no `PUBLIC_` prefix = server-only).

### Client-side interactivity (vanilla)

- **Theme** — (currently bypassed by `FORCED_THEME`, see Visual style) an `is:inline` script in the `<head>` of `BaseLayout.astro` reads `localStorage.theme` and sets `data-theme` (+ `.dark` class) on `<html>` before first paint (no FOUC). `ThemeToggle.astro` cycles light → dark → system on click; icons are shown/hidden via CSS rules on `html[data-theme='...']`.
- **Header** (`Header.astro` `<script>`) — live clock (`setInterval`), sticky ticker activation via `IntersectionObserver`, and the mobile menu: a full-screen `#mobile-menu` overlay (`hidden` + `data-state` = `closed` / `open` / `closing`). Opening plays a CRT power-on (`crt-on` keyframes on `.menu-panel`), then the `.menu-item` rows slice in staggered via `--i` while their `[data-menu-scramble]` labels are decrypted with `scramble()` exported from `src/scripts/glitch-text.ts`; closing plays `crt-off` and sets `hidden` after 400ms. It locks page scroll, moves focus to the close button and back, and closes on Esc, on link click, or when crossing the `md` breakpoint. No animation under reduced motion.
- **Dialogs** — never use the browser's `confirm()`, `alert()` or `prompt()`. For a question render `ConfirmDialog.astro` (a message on a handheld device: magenta frame, answers as a list) and open it with `await askConfirm(id)` from `src/scripts/confirm.ts`. The only exception is `beforeunload` in the editor (closing or reloading the tab), where browsers allow no custom dialog.
- **Glitch text** (`src/scripts/glitch-text.ts`, imported in `BaseLayout.astro`) — `IntersectionObserver` runs the decrypt animation once on each `[data-scramble]` element; the real text is server-rendered.

### Static data

Project entries are hardcoded in `src/data/projects.ts` as a typed `Project[]` array with bilingual `description` and `longDescription` fields, a `category` and a `logo` (a cyan line icon when the project has none).

They are rendered by `src/components/ProjectsMenu.astro`, a game-menu style registry: entries grouped by `projectCategories`, the selected one in solid accent. From `lg` up the project panel sits beside the list and one entry is always open; below, it opens under its entry and can be closed. Each project has a single panel in the DOM, right after its button (`aria-expanded`), moved to the second column by CSS grid. An inline script sets `data-enhanced` before paint: without JS there is no selection and every panel is shown.

The tech stack of the About section lives in `src/data/skills.ts` (`SkillGroup[]`) and is rendered by `src/components/TechStack.astro`: one row per category, one cut-corner box per technology. No skill levels or progress values, on purpose.

### Personal page

`/personal` (`PersonalPage.astro`) hosts the photo portfolio, the books read and the future blog, split into tabs:

- **Tabs** — `PersonalTabs.astro`: menu-style tiles (hexagon icon, item count, active tile in `--color-accent-hot`) labelled like a HUD menu (Immagini / Documenti / Registri). WAI-ARIA tabs pattern with arrow keys; each section is wrapped in a `[data-tab-panel]` `role="tabpanel"`. An inline script sets `html[data-personal-tab]` from the URL hash before paint (`#books`, `#photos-nature`…), global CSS shows only that panel; without JS the tab bar is hidden and every panel is shown. Clicking a tab updates the hash with `history.replaceState`.

- **Photos** — grouped by category: `photoCategories` in `src/data/photos.ts` (`PhotoCategory[]`, empty by default), image files in `src/assets/photos/{categoryId}/`, resolved via a recursive `import.meta.glob`. Each category renders as its own subsection (anchor `#photos-{id}`); empty categories are skipped, and with no entries at all an empty-state card is shown. Clicking a photo opens a native `<dialog>` lightbox (vanilla script in the component).
- **Image optimization** — the originals (~4000px, 3–8 MB each) are never sent to the browser. Grid thumbnails use `<Picture>` from `astro:assets` (AVIF 400/800/1200w with WebP fallback, `sizes` matching the 1/2/3-column grid; first row `eager` + `fetchpriority=high`), the lightbox gets a 2000px WebP from `getImage()` via `data-full`. Both `personal.astro` pages are `export const prerender = true` so the variants are generated once at build time (cold build ~2 min, then cached in `node_modules/.astro`). Keep it that way when adding photos: don't use `photo.image.src` directly.
- **Books read** — `BooksSection.astro`, data in `src/data/books.json`, typed by `src/data/books.ts` (`Book[]`: title, optional `reading`, optional author, optional ISBN, optional year read, optional `coverUrl`, optional local `cover`), edited from `/terminal` (books only, no comics). Covers are tried in order: local file in `src/assets/books/`, `coverUrl`, Open Library and IBS by ISBN (hosts in `src/data/cover-hosts.mjs`), optimized at build time; if all fail falls back to a typographic placeholder instead of breaking the build. Cards are inventory-style "data files"; a vanilla year filter (`aria-pressed` buttons, plus "undated") toggles `hidden` on `[data-book]`. It relies on the `[hidden] { display: none !important }` reset in `global.css` (Tailwind's `block` would otherwise override it).
- **Blog** — the section renders only when `PUBLIC_BLOG_ENABLED=true` is set (public env var, inlined at build time). Until then it is completely absent from the markup.

### Library page (blog + saved links + inspirations)

`/library` is a virtual library in a 3D cyberspace: three rows of shelves, articles on the left, inspirations in the middle, saved links on the right. It is linked from the header menu (`Library`), while the page and the articles stay `noindex` (`noindex` prop of `BaseLayout`).

- **Content** — Astro content collections (`src/content.config.ts`). Articles: `src/content/blog/{it,en}/{slug}.md`, same slug for the two translations; a missing translation falls back to the other language with a notice. Queries go through `src/lib/library.ts`: articles with `draft: true` show in dev and on Vercel previews (`VERCEL_ENV=preview`), never in production.
- **Saved links** — `src/lib/raindrop.ts` reads the 48 newest links of the Raindrop.io collection "Interesting" (`RAINDROP_TOKEN`); subcollections and the private `note` field are never published (`getReadingList`, with the notes, is only for `/terminal`). The two `library/index.astro` pages are not prerendered, so ISR refreshes the links every 6 hours. If Raindrop.io fails they answer 503 on purpose: Vercel then keeps the previous copy and retries.
- **Inspirations** — `src/lib/github.ts` reads all the public GitHub stars of `ehystiv`, page by page (moved here from the home page), with the same ISR refresh and the same 503 on failure as the links. In 3D they are the low island in the middle of the aisle (`ISLAND` in `volumes.ts`, `data-side="center"`). Each `[data-shelf]` section sets `data-type` (`article` / `link` / `inspiration`), which picks the color: yellow, cyan, magenta. Both the list and the 3D view show them all.
- **List first** — `LibraryPage.astro` renders a semantic list; `src/scripts/library/volumes.ts` reads the 3D volumes from that same DOM (`data-shelf`, `data-type`, `data-volume`, `data-meta`, `data-text`). An inline script sets `html[data-library]` (`3d` / `list` / `unsupported`) before paint: the list is shown without JS or WebGL 2, and by default under `prefers-reduced-motion`. The choice is stored in `localStorage['library-view']`. When the 3D view is missing for a technical reason (`html[data-library-issue]`: `webgl`, `privacy`, `error`), `#library-issue` says why.
- **Search** — `search.ts`, one field (`#library-search`) for both views: every word must appear in the title, meta or text, ignoring case and accents. In the list it hides the other entries; in 3D it lists the matches in a panel (titles first) and picking one calls `select(index)`, like the arrows. Its `keydown` events stop at the form, because the engine listens for WASD on the window. Hidden without JS.
- **3D** — `view.ts` (view switch, card, URL hash) imports `engine.ts` (three.js: camera, input, bloom) on demand, so no other page downloads it. `world.ts` builds the scene, all procedural; `covers.ts` the volumes that can be opened; `textures.ts` draws covers and signs on canvas. With motion off the scene is still and the camera jumps, rendering only when something changes. On slow devices the engine lowers the resolution, then turns the bloom off.
- **Endless aisle** — there is no far end and the glowing core keeps its distance (`CORE_DISTANCE`). Only what is within `REACH` (24 m) of the visitor exists: `world.ts` makes a few identical shelf segments leapfrog, `covers.ts` creates covers and textures ahead and frees them behind, so hundreds of volumes cost as much as a few. Each side starts over after its own length (`plan.periods`), hence a volume has many copies (`lap`): deep links and arrows go to the closest one. Shelves take shape by distance from the camera (`built()` in the shaders, `builtAt()` for covers), so it works with motion off too.
- **Easter egg** — `cat.ts`: a cat asleep in the 3D view, in 3 hiding places and then by the entrance (`localStorage['library-cat']`, 0 to 3). Click it, or walk up to it and press Enter; its notes are in `translations[locale].library.cat`. Its body is sculpted at load time from soft shapes (`sculpt.ts`), its look (red side light, scan lines, bits of data) is a shader. It is never mentioned in the interface.
- **Deep links** — `/library#blog-{slug}`, `/library#link-{id}` and `/library#star-{id}` open in front of that volume.
- `BaseLayout` has a `bare` prop (no header/footer) used here; `MotionToggle.astro` is shared with `Header.astro`.

### Private terminal

`/terminal` (`TerminalPage.astro`) is a private dashboard for the site owner. It is linked only from the footer.

- **Login** — `src/lib/auth.ts` + `src/pages/api/auth/`: GitHub OAuth with PKCE, no scopes, one allowed account (`OWNER_ID`). No database: the session is an HMAC-signed `HttpOnly` cookie, valid 30 days, signed with `GITHUB_OAUTH_CLIENT_SECRET` (a new secret ends every session). Without the two OAuth variables the page says that login is not configured.
- **Never cached** — private routes and `/api/*` are in `isr.exclude` in `astro.config.mjs`. A private route missing there would be cached by ISR and served to everyone. Check the session (`isOwner`) in each page before rendering private data.
- **The repository is public**: private data must come from an external service at request time, never from a file here.
- **Panels** — `Terminal.astro`: Projects (open PRs, issues and latest commits, `src/lib/github.ts`), Books (`TerminalBooks.astro`), To read (Raindrop.io with private notes, `getReadingList`), Articles (`TerminalArticles.astro`). A source that fails shows an error in its own list.
- **Article editor** — `/terminal/editor` (`EditorPage.astro`, `src/scripts/editor.ts`), saved through `POST /api/articles`. `src/lib/editor.ts` reads and commits the Markdown files on `main` with the GitHub API (`src/lib/repository.ts`, `GITHUB_EDITOR_TOKEN`), so it always shows the repository, not the last deploy. Drafts are public in the repository, by choice. Before the commit it checks what would break the build: the front matter (`articleSchema` in `src/lib/article.ts`, shared with `content.config.ts`) and images with a relative path. The file `sha` stops it from overwriting a newer version. Images (`resize-image.ts`, `POST /api/images`) are resized in the browser, which also drops their location data, and stored as Git blobs without a commit; saving commits the ones used in the text to `public/blog/`, in the same commit as the article. Images removed from the text, or left by a deleted article (`DELETE /api/articles`, one language at a time), are deleted in that commit unless another article uses them; they stay in the Git history. The preview uses `marked`, close to but not the same as Astro's renderer (no code highlighting).
- **Book editor** — `TerminalBooks.astro` (`src/scripts/book-editor.ts` draws the lists), saved through `/api/books` (`src/lib/books.ts`): add, change, mark as read, delete. Each change commits `src/data/books.json` to `main`, with the same token and the same `sha` check as the articles (`src/lib/repository.ts`). A new book, or one that changes status, goes on top of the file. Deleting a book also deletes its local cover. Without the token the lists are read-only.
- The menu style is shared with `ProjectsMenu.astro`: `src/styles/registry.css` and `src/scripts/registry.ts`.

### Analytics

`<Analytics />` (`@vercel/analytics/astro`) and `<SpeedInsights />` (`@vercel/speed-insights/astro`) in `BaseLayout.astro`, rendered only when `!import.meta.env.DEV`.

### Environment variables

| Variable                     | Required | Purpose                                             |
| ---------------------------- | -------- | --------------------------------------------------- |
| `API_TOKEN`                  | Yes      | api-ninjas.com key for the joke                     |
| `GITHUB_TOKEN`               | No       | raises GitHub API rate limit for the stars          |
| `GITHUB_EDITOR_TOKEN`        | No       | saves the articles and books edited in /terminal    |
| `RAINDROP_TOKEN`             | No       | Raindrop.io test token for the links of /library    |
| `GITHUB_OAUTH_CLIENT_ID`     | No       | OAuth app for the login of /terminal                |
| `GITHUB_OAUTH_CLIENT_SECRET` | No       | secret of that app; it also signs the sessions      |
| `PUBLIC_BLOG_ENABLED`        | No       | set to `true` to show the blog section on /personal |

## Accessibility

Keep these conventions when touching UI (verified with axe-core + manual checks; zero axe violations at the time of writing):

- **Strings**: every a11y label lives in `translations[locale].a11y` (skip link, new-tab hint, menu/close labels, pause button, status bar, joke, stars). Never hardcode English labels.
- **Decorative symbols are never read**: arrows (`→ ↓ ↗`), `>`, `◆ ★`, katakana signs, HUD readouts and the menu numbering are wrapped in `aria-hidden="true"`. Translations contain no `//` or `→`: the `// ` before pre-titles comes from `.hud-prefix::before` with empty CSS alt text (`content: '// ' / ''`).
- **Glitch copies**: `.glitch::before/::after` use `content: attr(data-text) / ''` so the heading is read once. Decrypt (`scramble()`) moves the real text into an `.sr-only` span and animates only an `aria-hidden` copy.
- **Repeated/moving text**: marquees (footer copyright, joke) are `aria-hidden` with a single `.sr-only` copy; the status-bar ticker and clock are `aria-hidden`.
- **Links opening a new tab** (`target="_blank"`) must include `<span class="sr-only">{t.a11y.new_tab}</span>`. Icon-only links need an `.sr-only` name matching the visible icon (label-in-name).
- **Focus**: global yellow `:focus-visible` ring; cut-corner elements (`.btn-cyber`, `.cyber-panel`) draw it inside (`outline-offset: -6px`) because `clip-path` would cut an outer outline. Skip link to `<main id="main">` is the first focusable element.
- **Motion**: under `prefers-reduced-motion` or `html[data-motion='paused']` (the `FX` pause button in the status bar, stored in `localStorage.motion`, applied before paint by an inline script) all animations jump to their end state and smooth scroll is off. JS effects check `motionDisabled()` from `glitch-text.ts`.
- **Mobile menu**: while open, everything outside it gets `inert` (focus and screen readers stay in the dialog).
- **Minimum text size**: 12px (`text-xs`); don't use `text-[10px]`.
- **Language**: the language switch has `lang`/`hreflang` of the target language and an `aria-label` in that language.

## Visual style

The site uses a generic **cyberpunk / neon city** aesthetic. When adding or modifying UI, stay consistent with these rules:

**No references to specific games, films or other IP** (e.g. no "Night City", "2077", "Netrunner", in-game place names or katakana that spells them): only generic sci-fi/HUD vocabulary.

### Design language

- Thin 1px neon borders (`--color-border`), never thick black borders. Panels and buttons have a **cut bottom-right corner** (`clip-path`). Their real border is transparent; the 1px frame is painted by `::before` as a single evenodd `clip-path` shape (outer path minus inner path), so the diagonal always meets the edges. Don't put other `::before` content on `.cyber-panel` / `.btn-cyber`; tune them with `--frame-cut` / `--frame-color` (or `--cut`, `--panel-line`, `--btn-line`).
- Glow instead of drop shadows: `text-shadow`/inset `box-shadow` via `--glow-accent`, `--glow-alt`, `--glow-inset-hover`. Outer box-shadows on clipped elements get cut off, so hover effects use inset glow + `translateY(-4px)` (`.hover-neon`).
- Palette: neon yellow `#FCEE0A`, neon cyan `#00F0FF`, hot magenta `#FF2A6D`. Two themes: **Night** (dark, neon on near-black) and **Day** (light, black on neon yellow, red `#E6003A` accent).
- HUD details: `// LABEL` pre-titles (`.hud-label`), neon gradient rules (`.neon-rule`), corner brackets (`.hud-corners`), CRT scanlines over the page (`body::after`), vertical katakana neon sign in the hero (デベロッパー, "developer").
- Logo: inline SVG in `src/components/Logo.astro` ("E" monogram + blinking terminal cursor in a cut-corner frame), colored via theme variables. `src/assets/favicon.svg` is the same mark with fixed Night colors.
- All interactive text links (except those with `.no-underline`) get a sliding glowing underline in `--color-accent` via `::after`.

### Typography

- **Headings** → `Orbitron` (`--font-display`), weight 800–900, uppercase.
- **Body** → `Rajdhani` (sans-serif, weight 500).
- UI labels, tags, buttons, and nav items are always `font-mono` (`JetBrains Mono`), `uppercase`, wide tracking.

### CSS variables (defined in `src/styles/global.css`)

| Variable             | Day (light)  | Night (dark)            |
| -------------------- | ------------ | ----------------------- |
| `--color-bg`         | `#fcee0a`    | `#05040b`               |
| `--color-surface`    | `#fff69a`    | `#0d0b1a`               |
| `--color-fg`         | `#0a0a12`    | `#e6f7ff`               |
| `--color-accent`     | `#e6003a`    | `#fcee0a`               |
| `--color-accent-alt` | `#006b78`    | `#00f0ff`               |
| `--color-accent-hot` | `#e6003a`    | `#ff2a6d`               |
| `--color-muted`      | `#4a4520`    | `#8c90b8`               |
| `--color-border`     | `#0a0a12`    | `rgb(0 240 255 / 0.35)` |
| `--color-bar-bg/-fg` | black/yellow | yellow/black            |
| `--color-ink`        | `#05040b`    | (same)                  |

**The site is currently locked to Night**: `FORCED_THEME = 'dark'` in `src/theme.ts` renders `class="dark" data-theme="dark"` on `<html>` server-side (works without JS), makes the inline theme script skip `localStorage`, and hides `ThemeToggle` in `Header.astro`. The Day palette and all switching code are kept: set `FORCED_THEME = null` to restore the toggle.

When not forced, dark mode is applied by adding the `.dark` class to `<html>` (managed by the inline theme script + `ThemeToggle` script). An explicit `data-theme="light"` choice overrides the OS dark preference; with no JS, `prefers-color-scheme` is the fallback. Always use the CSS variables rather than hardcoded colors.

### Reusable CSS classes (defined in `src/styles/global.css`)

Base element styles live in `@layer base` and these classes in `@layer components`, so Tailwind utilities can always override them.

- `.btn-cyber` / `.btn-cyber-filled` — outlined neon / filled accent button with cut corner.
- `.cyber-panel` — surface card with neon border and cut corner (`--cut` to resize). `.cyber-border` — plain 1px neon border.
- `.hover-neon` — lift + inner glow + cyan border on hover.
- `.tag` / `.tag-filled` — small monospaced uppercase label.
- `.neon-text` / `.neon-text-alt` — accent / cyan text with glow.
- `.hud-label`, `.neon-rule`, `.hud-corners` — HUD decorations.
- `.glitch` — RGB-split glitch effect; requires `data-text` equal to the element's text.
- `.glitch-hover` — short RGB-split + skew burst (`glitch-burst` keyframes) on hover/focus of the element or of a parent `.group`; makes the element `inline-block`. `.btn-cyber` gets the same burst on hover.
- `data-scramble` (attribute) — text-only element that "decrypts" from random glyphs when scrolled into view, then bursts; driven by `src/scripts/glitch-text.ts` (loaded in `BaseLayout.astro`, skipped under reduced motion). Used on section `h2`s and `.hud-label` pre-titles.
- `.flicker` — neon sign flicker. `.cursor-blink` — blinking `_` cursor.
- `.animate-marquee` — continuous horizontal scroll (footer copyright bar).

Animations are disabled under `prefers-reduced-motion: reduce`.
