import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const entries = [
  'monaco-editor/esm/vs/editor/editor.worker.js',
  'monaco-editor/esm/vs/language/json/json.worker.js',
  '@shikijs/monaco'
];

const missing = entries.filter(entry => {
  try { return !existsSync(fileURLToPath(import.meta.resolve(entry))); }
  catch { return true; }
});

if (missing.length) {
  console.error('Book editor dependencies are missing: ' + missing.join(', '));
  console.error('Run npm ci in the Book repository root (not experiments/visuals-language), then restart npm run dev.');
  process.exitCode = 1;
}
