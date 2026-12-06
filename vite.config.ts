import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, searchForWorkspaceRoot, type Plugin } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildContent } from './scripts/build-content.mjs';

function markdownDocs(): Plugin {
  let rebuilding = false;
  return {
    name: 'cvolo-markdown-docs',
    async buildStart() {
      await buildContent();
    },
    configureServer(server) {
      const contentRoot = path.resolve('src/content');
      server.watcher.add(contentRoot);
      server.watcher.on('all', async (event, file) => {
        if (!['add', 'change', 'unlink'].includes(event)) return;
        if (!file.endsWith('.md') || !path.resolve(file).startsWith(contentRoot) || rebuilding) return;
        rebuilding = true;
        try {
          await buildContent();
          server.ws.send({ type: 'full-reload' });
        } finally {
          rebuilding = false;
        }
      });
    }
  };
}

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [markdownDocs(), tailwindcss(), sveltekit()],
  // The source viewer imports Shiki lazily. Pre-bundle it before the first
  // click so late dependency discovery cannot reload the development page.
  optimizeDeps: {
    include: ['shiki', 'monaco-editor', '@shikijs/monaco', '@lucide/svelte', 'bits-ui', 'i18next', 'smol-toml', '@cvolo/visuals/client'],
    // CVIS ships complete ESM worker bundles. Do not discover and optimize
    // them on first use: that can reload the page during a format switch.
    exclude: ['@cvolo/cvis/browser/compiler', '@cvolo/cvis/browser/language']
  },
  // Restrict development-server access to the Book workspace.
  server: {
    warmup: {
      clientFiles: ['src/routes/[lang]/[version]/docs/[section]/+page.svelte', 'src/routes/[lang]/[version]/docs/[...slug]/+page.svelte'],
      ssrFiles: ['src/routes/[lang]/[version]/docs/[...slug]/+page.server.ts']
    },
    fs: {
      strict: true,
      allow: [searchForWorkspaceRoot(root)]
    }
  }
});
