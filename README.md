# Cvolo documentation

Official [Cvolo documentation](https://cvololang.github.io/book/), built with [Book Engine](https://github.com/CvoloLang/book-engine).

Requires Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Use `npm run build` to generate the static site, `npm run preview` to inspect it, and `npx --no-install book output .` to locate the output.

## Content

- `src/content/main/en/` — English articles.
- `src/content/main/ru/` — Russian articles.
- `config/` — site configuration, versions and diagram styles.
- `static/` — site assets.
- `examples/` — language examples.

Edit Markdown directly or open the content directory in Obsidian with [Obsidian Visual](https://github.com/CvoloLang/obsidian-visual). Keep translated filenames and chapter metadata in sync. The engine host in `.book-engine/` is generated and must not be committed.

The engine is pinned to the 0.1.1 Preview release. Engine development and release checks belong in the separate Book Engine repository.
