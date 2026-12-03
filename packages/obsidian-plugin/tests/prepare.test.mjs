import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareDiagram, resolveFormat } from '../src/prepare.ts';

test('Book JSON and TOML fences resolve to the same canonical document', () => {
  assert.equal(resolveFormat('{"title":"Memory"}', '```diagram json'), 'json');
  assert.equal(resolveFormat('title = "Memory"', '```diagram toml'), 'toml');
  assert.equal(resolveFormat('title = "Memory"'), 'toml');
  assert.deepEqual(JSON.parse(prepareDiagram('title = "Memory"', 'toml', {})),
    JSON.parse(prepareDiagram('{"title":"Memory"}', 'json', {})));
});

test('bundled style libraries merge with local styles and prefer TOML', () => {
  const source = '{"styleLibrary":"memory","styles":{"cell":{"stroke":"#123456"}}}';
  const libraries = { 'memory.toml': '[styles.cell]\nfill = "#abcdef"\n',
    'memory.json': '{"styles":{"cell":{"fill":"#000000"}}}' };
  assert.deepEqual(JSON.parse(prepareDiagram(source, 'json', libraries)),
    { styles: { cell: { fill: '#abcdef', stroke: '#123456' } } });
});

test('untrusted library names and documents are rejected', () => {
  assert.throws(() => prepareDiagram('{"styleLibrary":"../memory"}', 'json', {}), /invalid style name/);
  assert.throws(() => prepareDiagram('{"styleLibrary":"missing"}', 'json', {}), /missing style library/);
  assert.throws(() => prepareDiagram('{"__proto__":{}}', 'json', {}), /reserved property/);
  assert.throws(() => prepareDiagram('{"styleLibrary":"bad"}', 'json', {'bad.json':'{"styles":{},"script":"x"}'}), /requires a styles table/);
});
