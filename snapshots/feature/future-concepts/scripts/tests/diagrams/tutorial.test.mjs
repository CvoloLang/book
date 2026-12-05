import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { marked } from 'marked';
import { extractVisualBlocks } from '../../lib/visual-fences.ts';
import { prepareDiagram } from '../../lib/prepare-diagram.ts';
import { getVariants, getControls, renderDiagramExports } from '../../../packages/visuals/src/index.ts';

const root = new URL('../../../src/content/main/', import.meta.url);

async function* articles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    if (entry.isDirectory()) yield* articles(url);
    else if (entry.name.endsWith('.md')) yield url;
  }
}

function isTextDiagram(text) {
  // Match drawing characters or ASCII connectors, not commands, single paths,
  // constraints, literal code or program output.
  return /[\u2500-\u257f]/u.test(text) ||
    /\+[-=]{3,}\+|[-=]{3,}>|<[-=]{3,}|\s->\s|[←→↑↓]/u.test(text) ||
    /^\s*\|\s*$/m.test(text);
}

test('tutorial diagrams are declarative, interactive and render in every finite choice state', async () => {
  const counts = new Map();
  const failures = [];
  let total = 0;
  let states = 0;

  for (const locale of ['ru', 'en']) {
    const directory = new URL(locale + '/book/', root);
    for await (const file of articles(directory)) {
      const markdown = await readFile(file, 'utf8');
      const article = file.pathname.slice(directory.pathname.length);
      const location = locale + '/' + article;

      marked.walkTokens(marked.lexer(markdown), token => {
        if (token.type === 'html' && /<svg\b/i.test(token.raw)) {
          failures.push(location + ': use a diagram fence instead of inline SVG');
        }
        if (token.type === 'code' && /^(?:text|plain|plaintext)?$/i.test(token.lang ?? '') && isTextDiagram(token.text)) {
          failures.push(location + ': replace text diagrams with interactive diagram fences');
        }
      });

      const diagrams = extractVisualBlocks(markdown).filter(block => block.kind === 'diagram');
      if (locale === 'ru') counts.set(article, diagrams.length);
      else if (counts.get(article) !== diagrams.length) failures.push(location + ': diagram count differs between locales');

      for (const block of diagrams) {
        try {
          const source = await prepareDiagram(block.source, block.format);
          assert.ok(getControls(source).length > 0, 'tutorial diagram has no reader controls');
          for (const state of getVariants(source)) {
            const exports = renderDiagramExports(source, state);
            assert.match(exports.light, /<\/svg>$/);
            assert.match(exports.dark, /<\/svg>$/);
            states++;
          }
          total++;
        } catch (error) {
          failures.push(location + ':' + block.line + ': ' + error.message);
        }
      }
    }
  }

  assert.equal(failures.length, 0, failures.join('\n'));
  assert.ok(total >= 38, 'expected interactive tutorial diagrams in both locales');
  console.log('Validated ' + total + ' tutorial diagrams in ' + states + ' finite states (both themes).');
});
