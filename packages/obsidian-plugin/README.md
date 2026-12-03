# Cvolo Visuals for Obsidian

Experimental standalone host for the Book's shared diagram renderer. Targets Obsidian 1.15.1 and later. No server, remote resources, or author-provided JavaScript are required.

## Installation

Download main.js, manifest.json and styles.css from the obsidian-0.4.0 release in CvoloLang/book. Copy all three into your vault's .obsidian/plugins/cvolo-visuals/ directory, then enable Cvolo Visuals in Settings > Community plugins. Restart Obsidian if needed.

Copy a diagram, diagram json or diagram toml fenced block from the Book into a note. The plugin recognizes JSON and TOML content and uses the same validated SVG renderer and interactive runtime. The Book's bundled style libraries are included at build time.

## Development

From the repository root, using Node.js 22.12 or later:

```sh
npm ci
node --experimental-strip-types --test packages/obsidian-plugin/tests/*.test.mjs
node packages/obsidian-plugin/build.mjs
```

The three installable files are generated in packages/obsidian-plugin/dist/. To smoke-test the built bundle with a browser-based mock of the Obsidian API:

```sh
npx playwright install chromium
npx playwright test --config packages/obsidian-plugin/playwright.config.mjs
```

## Scope of 0.4.0

Reading View and Live Preview diagrams share a runtime within their respective pane. Live Preview uses Obsidian's native code block processor; use Edit Markdown to move the editor cursor into the authored fence. Ambiguous or stale matches are refused instead of editing the wrong block. Compatible `shared` controls synchronize across rendered diagrams, and code fences with `visual-id` can be linked to diagram inspection. Ambiguous code matches are left unchanged. Separate preview panes have independent state. Embedded literal code and linked source blocks use offline Shiki highlighting with the Book's grammar files and light/dark themes. Unsupported or failed tokenization falls back to plain text. The engine is initialized lazily and disposed on plugin unload. Live Preview behavior has browser-mock tests, but real Obsidian, nested embeds, pop-out windows, mobile and Obsidian 1.16 early access require manual verification; state is not persisted when a pane is recreated. The plugin is not submitted to the Community Plugins directory.
