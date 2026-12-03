# Cvolo Visuals for Obsidian

Experimental standalone host for the Book's shared diagram renderer. Targets Obsidian 1.15.1 and later. No server, remote resources, or author-provided JavaScript are required.

## Installation

Download main.js, manifest.json and styles.css from the obsidian-0.1.0 release in CvoloLang/book. Copy all three into your vault's .obsidian/plugins/cvolo-visuals/ directory, then enable Cvolo Visuals in Settings > Community plugins. Restart Obsidian if needed.

Copy a diagram, diagram json or diagram toml fenced block from the Book into a note. The plugin recognizes JSON and TOML content and uses the same validated SVG renderer and interactive runtime. The Book's bundled style libraries are included at build time.

## Development

From the repository root, using Node.js 22.12 or later:

```sh
npm ci
node --experimental-strip-types --test packages/obsidian-plugin/tests/*.test.mjs
node packages/obsidian-plugin/build.mjs
```

The three installable files are generated in packages/obsidian-plugin/dist/.

## Scope of 0.1.0

This is a first experimental release. Individual diagrams have interactive controls, transitions, inspection, playback and export from the shared runtime. Each code block owns its own state; cross-block shared state and visual-id linked code are not supported yet. Literal code without supplied tokens is rendered as plain text; the Book's server-side highlighter is not bundled. Reading View is the primary target; Live Preview, pop-out windows, mobile and Obsidian 1.16 early access require manual verification. The plugin is not submitted to the Community Plugins directory.
