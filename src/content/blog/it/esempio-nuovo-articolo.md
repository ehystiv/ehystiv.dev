---
title: Aggiungere un articolo
description: 'Esempio: dove mettere il file e quali campi compilare.'
date: 2026-12-23
tags: [esempio, guida]
draft: true
---

Un articolo è un file Markdown in `src/content/blog/it/`. Il nome del file diventa l'indirizzo della pagina.

```md
---
title: Titolo dell'articolo
description: Una frase che lo riassume.
date: 2026-12-23
tags: [astro, css]
---

Testo dell'articolo.
```

## Traduzione

La versione inglese va in `src/content/blog/en/`, con lo stesso nome del file. Se manca, la pagina inglese mostra il testo italiano.

## Bozze

Con `draft: true` l'articolo si vede in locale e nelle anteprime. Il sito pubblico non lo mostra.
