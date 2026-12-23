---
title: Salvare un link
description: 'Esempio: come aggiungere un link agli scaffali.'
date: 2026-12-22
tags: [esempio, guida]
draft: true
---

I link stanno tutti in `src/content/links/links.yaml`. Ogni voce è un volume sullo scaffale.

```yaml
- id: nome-unico
  title: Titolo del link
  url: https://example.com
  category: dev
  date: 2026-12-22
  note:
    it: Perché vale la pena.
    en: Why it is worth it.
```

La nota è facoltativa. Le categorie sono in `src/data/library.ts` e ognuna ha i suoi scaffali.
