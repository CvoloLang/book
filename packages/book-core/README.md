# Book Core

A standalone Node.js content generator for versioned, localized Markdown documentation. It does not require SvelteKit, Cvolo, Visuals or a browser.

Requires Node.js 22.12 or later.

```js
import { buildContent } from '@cvolo/book-core';

const stats = await buildContent({ root: process.cwd() });
console.log(stats);
```

The root contains config/book.toml and config/versions.toml. Markdown is organized as src/content/<version>/<language>/<section>/; navigable chapter directories contain index.md and chapter.toml. Override contentDir, generatedDir and staticDir with absolute paths when integrating a different layout.

The generated directory receives site-config.json, manifest.json, topics.json, anchors.json, source-links.json, stats.json and routes.json. The static directory receives search-index.json. Separate projects may build concurrently when their output directories are distinct.

This package generates the content model, not the HTML website. The SvelteKit frontend remains in Book. Package archives can be built locally with npm pack ./packages/book-core from the repository root.

## Command line

After installing the package, run `npx book-core build` from the project root. Use `--root` to select another project and `--content`, `--generated`, or `--static` to override paths relative to that root. Run `npx book-core --help` for usage.
