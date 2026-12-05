import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const entries = [
  'monaco-editor/esm/vs/editor/editor.worker.js',
  'monaco-editor/esm/vs/language/json/json.worker.js',
  '@shikijs/monaco',
  '@cvolo/cvis/browser/compiler',
  '@cvolo/cvis/browser/language',
  '@cvolo/cvis/grammar.json'
];

const missing = entries.filter(entry => {
  try { return !existsSync(fileURLToPath(import.meta.resolve(entry))); }
  catch { return true; }
});

if (missing.length) {
  console.error('Book editor dependencies are missing: ' + missing.join(', '));
  console.error('Run npm ci in the Book repository root, then restart npm run dev.');
  process.exitCode = 1;
}
