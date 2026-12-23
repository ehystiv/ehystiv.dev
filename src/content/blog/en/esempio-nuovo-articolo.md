---
title: Adding an article
description: 'Example: where the file goes and which fields to fill in.'
date: 2026-12-23
tags: [example, guide]
draft: true
---

An article is a Markdown file in `src/content/blog/en/`. The file name becomes the address of the page.

```md
---
title: Article title
description: One sentence that sums it up.
date: 2026-12-23
tags: [astro, css]
---

Article text.
```

## Translation

The Italian version goes in `src/content/blog/it/`, with the same file name. If one is missing, the page shows the other language.

## Drafts

With `draft: true` the article is visible locally and on previews. The public site does not show it.
