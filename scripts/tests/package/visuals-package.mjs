import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const temp = mkdtempSync(join(root, '.visuals-package-test-'));
try {
  writeFileSync(join(temp, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
  writeFileSync(join(temp, 'smoke.mjs'), `
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderDiagramSvg, renderDiagramFigure, getControls, getState, applyAction } from '@cvolo/visuals';
import { enhanceDiagrams } from '@cvolo/visuals/client';

const source = JSON.stringify({
  controls: [{ kind: 'number', id: 'count', label: 'Count', min: 0, max: 4, default: 1 }],
  actions: [{ id: 'next', label: 'Next', updates: [{ target: 'count', op: 'increment' }] }],
  body: { kind: 'node', title: { $concat: ['Count: ', { $var: 'count' }] } }
});
const state = applyAction(source, getState(getControls(source)), 'next');
assert.match(renderDiagramSvg(source, 'dark', state), /Count: 2/);
assert.match(renderDiagramFigure(source, 'en', 'external'), /data-diagram-action="next"/);
assert.equal(typeof enhanceDiagrams, 'function');
assert.match(readFileSync(new URL(import.meta.resolve('@cvolo/visuals/styles.css')), 'utf8'), /book-diagram/);
assert.ok(JSON.parse(readFileSync(new URL(import.meta.resolve('@cvolo/visuals/schema.json')), 'utf8')).$defs);
`);
  execFileSync(process.execPath, ['smoke.mjs'], { cwd: temp, stdio: 'inherit' });
  const compiler = fileURLToPath(new URL('../../../node_modules/typescript/bin/tsc', import.meta.url));
  writeFileSync(join(temp, 'smoke.ts'), `
import { renderDiagramSvg, type State } from '@cvolo/visuals';
import { enhanceDiagrams } from '@cvolo/visuals/client';
const state: State = {};
const svg: string = renderDiagramSvg('{}', 'light', state);
const mount: typeof enhanceDiagrams = enhanceDiagrams;
void svg;
void mount;
`);
  execFileSync(process.execPath, [compiler, '--strict', '--noEmit', '--target', 'ES2022', '--module', 'NodeNext', '--lib', 'ES2022,DOM,DOM.Iterable', 'smoke.ts'], { cwd: temp, stdio: 'inherit' });
  const installed = JSON.parse(readFileSync(join(root, 'node_modules/@cvolo/visuals/package.json'), 'utf8'));
  assert.equal(Object.keys(installed.dependencies ?? {}).length, 0);
  console.log('Installed release package: native ESM, state actions, client entry, CSS, schema and declarations verified.');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
