import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { renderDiagramSvg, renderDiagramFigure } from '@cvolo/visuals';
import { extractDiagrams } from '../../export-diagrams.mjs';

test('named styles resolve local overrides and reject invalid references', async () => {
  const { materializeDiagram, mergeStyleLibrary } = await import('@cvolo/visuals');
  const source = JSON.stringify({ styleLibrary: 'memory', styles: { value: { radius: 12 } },
    body: { kind: 'node', title: 'Value', styleRef: 'value', style: { strokeWidth: 3 } } });
  const prepared = mergeStyleLibrary(source, { value: { fill: '#12345680', radius: 8 } });
  assert.deepEqual(JSON.parse(materializeDiagram(prepared)).body.style, { fill: '#12345680', radius: 12, strokeWidth: 3 });
  assert.match(renderDiagramSvg(prepared), /#12345680/);
  assert.throws(() => materializeDiagram(source), /resolve the library/);
  assert.throws(() => materializeDiagram(prepared.replace('"styleRef":"value"', '"styleRef":"missing"')), /body.styleRef/);
  assert.throws(() => materializeDiagram(prepared.replace('"strokeWidth":3', '"strokeWidth":-1')), /body.style.strokeWidth/);
});

test('renderer reports nested element locations and validates shared styling properties', () => {
  const source = JSON.stringify({ body: { kind: 'column', children: [{ kind: 'node', title: 'Item', width: -1 }] } });
  assert.throws(() => renderDiagramSvg(source), /body\.children\[0\].*width/);
  const styled = JSON.stringify({ body: { kind: 'ellipse', style: { padding: 24, dashed: true, strokeOpacity: .5 }, children: [{ kind: 'node', title: 'Item' }] } });
  assert.match(renderDiagramSvg(styled), /stroke-dasharray="6 4"/);
});

test('TOML libraries resolve consistently for both localized examples', async () => {
  const { resolveDiagramStyleLibrary } = await import('../../lib/visual-styles.mjs');
  const { materializeDiagram } = await import('@cvolo/visuals');
  for (const locale of ['ru', 'en']) {
    const url = new URL('../../../src/content/main/' + locale + '/authoring/03-visuals/3-10-visual-styles.md', import.meta.url);
    const [{ source }] = extractDiagrams(await readFile(url, 'utf8'));
    const prepared = await resolveDiagramStyleLibrary(source);
    const document = JSON.parse(materializeDiagram(prepared));
    assert.equal(document.body.children[0].children[0].style.radius, 10);
    assert.equal(document.body.children[0].children[1].style.strokeWidth, 3);
    assert.equal(document.body.children[1].segments[1].style.dashed, true);
    for (const theme of ['light', 'dark']) assert.match(renderDiagramSvg(prepared, theme), /<\/svg>$/);
    assert.match(renderDiagramFigure(prepared, locale, 'styles', source), /styleLibrary/);
  }
  await assert.rejects(resolveDiagramStyleLibrary(JSON.stringify({ styleLibrary: '../book' })), /invalid style name/);
});

test('JSON and TOML diagram documents produce identical output', async () => {
  const { normalizeDiagramDocument } = await import('../../lib/diagram-formats.ts');
  const json = JSON.stringify({ title: 'Transfer', body: { kind: 'row', children: [
    { kind: 'node', id: 'a', title: 'First' }, { kind: 'node', id: 'b', title: 'Second' }
  ] }, edges: [{ from: 'a', to: 'b' }] });
  const toml = [
    'title = "Transfer"', '[body]', 'kind = "row"',
    '[[body.children]]', 'kind = "node"', 'id = "a"', 'title = "First"',
    '[[body.children]]', 'kind = "node"', 'id = "b"', 'title = "Second"',
    '[[edges]]', 'from = "a"', 'to = "b"'
  ].join('\n');
  const prepared = normalizeDiagramDocument(toml, 'toml');
  assert.deepEqual(JSON.parse(prepared), JSON.parse(json));
  for (const theme of ['light', 'dark']) assert.equal(renderDiagramSvg(prepared, theme), renderDiagramSvg(json, theme));
  assert.match(renderDiagramFigure(prepared, 'en', 'toml', toml, 'toml'), /diagram toml/);
  assert.throws(() => normalizeDiagramDocument('title = inf', 'toml'), /non-JSON value/);
  assert.throws(() => normalizeDiagramDocument('title = 2025-01-01', 'toml'), /non-JSON value/);
  assert.throws(() => normalizeDiagramDocument('title = "A"\ntitle = "B"', 'toml'));
});

test('TOML expressions use quoted directive keys and nested tables', async () => {
  const { normalizeDiagramDocument } = await import('../../lib/diagram-formats.ts');
  const { getControls, getState, applyAction } = await import('@cvolo/visuals');
  const source = normalizeDiagramDocument([
    '[[controls]]', 'kind = "number"', 'id = "count"', 'label = "Count"', 'min = 0', 'max = 5', 'default = 1',
    '[[actions]]', 'id = "next"', 'label = "Next"',
    '[[actions.updates]]', 'target = "count"', 'op = "increment"', 'value = 1',
    '[body]', 'kind = "metric"', 'title = "Count"', 'code = { "$format" = "number", value = { "$var" = "count" } }'
  ].join('\n'), 'toml');
  const state = getState(getControls(source));
  assert.equal(applyAction(source, state, 'next').count, 2);
  assert.match(renderDiagramSvg(source, 'light', { count: 3 }), />3<\/text>/);
});

test('portable extraction preserves linked code and explicit diagram formats in article order', async () => {
  const { extractVisualBlocks } = await import('../../lib/visual-fences.ts');
  const tick = String.fromCharCode(96).repeat(3);
  const blocks = extractVisualBlocks([
    tick + 'cvolo visual-id=entry', '    int Value;', tick,
    tick + 'diagram toml', '[body]', 'kind = "node"', tick,
    tick + 'diagram format=json', '{"body":{"kind":"node"}}', tick
  ].join('\n'));
  assert.deepEqual(blocks.map(block => block.kind), ['code', 'diagram', 'diagram']);
  assert.equal(blocks[0].source, 'int Value;');
  assert.equal(blocks[0].id, 'entry');
  assert.equal(blocks[1].format, 'toml');
  assert.equal(blocks[2].format, 'json');
});

test('localized JSON and TOML authoring examples are equivalent', async () => {
  const { prepareDiagram } = await import('../../lib/prepare-diagram.ts');
  for (const locale of ['ru', 'en']) {
    for (const article of ['3-10-visual-styles', '3-11-visual-portability']) {
      const url = new URL('../../../src/content/main/' + locale + '/authoring/03-visuals/' + article + '.md', import.meta.url);
      const blocks = extractDiagrams(await readFile(url, 'utf8'));
      assert.equal(blocks.length, 2);
      const [json, toml] = await Promise.all(blocks.map(block => prepareDiagram(block.source, block.format)));
      for (const theme of ['light', 'dark']) assert.equal(renderDiagramSvg(json, theme), renderDiagramSvg(toml, theme));
    }
  }
});

test('portable linked code uses the shared inspection attributes and escapes text', async () => {
  const { renderLinkedCode } = await import('../../lib/linked-code.ts');
  const markup = await renderLinkedCode({
    kind: 'code', id: 'entry', language: 'text', line: 1, source: 'struct Entry\n{\n    <unsafe>&;\n}'
  });
  assert.match(markup, /data-visual-code-block="entry"/);
  assert.match(markup, /data-visual-code-line="3"/);
  assert.match(markup, /&lt;unsafe&gt;&amp;/);
  assert.doesNotMatch(markup, /<unsafe>/);
});

test('style libraries support explicit extensions and legacy extensionless TOML names', async () => {
  const { resolveDiagramStyleLibrary } = await import('../../lib/visual-styles.mjs');
  const makeSource = styleLibrary => JSON.stringify({ styleLibrary, body: { kind: 'node', styleRef: 'value' } });
  const [legacy, toml, json] = await Promise.all(['memory', 'memory.toml', 'memory.json'].map(name => resolveDiagramStyleLibrary(makeSource(name))));
  assert.equal(renderDiagramSvg(legacy), renderDiagramSvg(toml));
  assert.equal(renderDiagramSvg(toml), renderDiagramSvg(json));
});

test('TOML rejects unsafe keys and unrepresentable integers', async () => {
  const { normalizeDiagramDocument } = await import('../../lib/diagram-formats.ts');
  assert.throws(() => normalizeDiagramDocument('__proto__ = {}', 'toml'));
  assert.throws(() => normalizeDiagramDocument('width = 9007199254740993', 'toml'), /non-JSON value/);
});

test('format conversion retains nested templates, expressions and formula escapes', async () => {
  const { convertDiagramDocument, parseDiagramDocument, readDiagramFence } = await import('../../lib/diagram-formats.ts');
  const doc = { title: 'Formula', data: { values: [1, 2, 3] }, body: { kind: 'column', children: [
    { kind: 'math', latex: '\\frac{a}{b}' },
    { kind: 'metric', title: 'Sum', code: { $format: 'number', value: { $op: 'sum', args: [{ $ref: 'values' }] } } }
  ] } };
  const toml = convertDiagramDocument(JSON.stringify(doc), 'json', 'toml');
  // TOML uses null-prototype records; compare the portable document data.
  assert.deepEqual(JSON.parse(JSON.stringify(parseDiagramDocument(toml, 'toml'))), doc);
  const json = convertDiagramDocument(toml, 'toml', 'json');
  assert.deepEqual(JSON.parse(json), doc);
  assert.equal(renderDiagramSvg(json), renderDiagramSvg(JSON.stringify(doc)));
  assert.throws(() => convertDiagramDocument('{"data":{"values":[null]}}', 'json', 'toml'), /null at root.data.values/);
  const fence = String.fromCharCode(96).repeat(3);
  assert.deepEqual(readDiagramFence(fence + 'diagram toml\r\n' + toml.trimEnd() + '\r\n' + fence), { source: toml.trimEnd(), format: 'toml' });
  assert.throws(() => readDiagramFence(fence + 'javascript\nalert(1)\n' + fence), /expected a complete diagram fence/);
});

test('CVIS fences and standalone files use the shared preparation pipeline', async () => {
  const { diagramFileFormat, readDiagramFence } = await import('../../lib/diagram-formats.ts');
  const { prepareDiagram } = await import('../../lib/prepare-diagram.ts');
  const { applyAction } = await import('@cvolo/visuals');
  const source = 'diagram "Counter" { slider count = 1 in 0..5; action next "Next" when count < 5 { count += 1; } metric { code = formatNumber(count); } }';
  const tick = String.fromCharCode(96).repeat(3);
  const fence = tick + 'diagram cvis\n' + source + '\n' + tick;
  assert.equal(diagramFileFormat('example.cvis'), 'cvis');
  assert.deepEqual(readDiagramFence(fence), {source,format:'cvis'});
  const [block] = extractDiagrams(fence);
  assert.equal(block.format,'cvis');
  const prepared = await prepareDiagram(block.source,block.format);
  assert.equal(applyAction(prepared,{count:1},'next').count,2);
  assert.match(renderDiagramSvg(prepared,'light',{count:3}),/>3<\/text>/);
  await assert.rejects(prepareDiagram('diagram {','cvis'));
});

test('stack and heap tutorial CVIS examples render both localized variants', async () => {
  const { prepareDiagram } = await import('../../lib/prepare-diagram.ts');
  for (const locale of ['en','ru']) {
    const url = new URL('../../../src/content/main/' + locale + '/book/04-types/4-9-stack-and-heap.md', import.meta.url);
    const blocks = extractDiagrams(await readFile(url,'utf8')).filter(block => block.format === 'cvis');
    assert.equal(blocks.length,2);
    const [arrays,points] = await Promise.all(blocks.map(block => prepareDiagram(block.source,block.format)));
    for (const theme of ['light','dark']) {
      assert.notEqual(renderDiagramSvg(arrays,theme,{visibleCount:1}),renderDiagramSvg(arrays,theme,{visibleCount:5}));
      assert.notEqual(renderDiagramSvg(points,theme,{coordinate:0}),renderDiagramSvg(points,theme,{coordinate:30}));
    }
  }
});

test('ownership tutorial illustrates copying, moving and partial moves in both locales', async () => {
  const { prepareDiagram } = await import('../../lib/prepare-diagram.ts');
  const { materializeDiagram, applyAction } = await import('@cvolo/visuals');
  for (const locale of ['en', 'ru']) {
    const url = new URL('../../../src/content/main/' + locale + '/book/04-types/4-10-ownership.md', import.meta.url);
    const blocks = extractDiagrams(await readFile(url,'utf8')).filter(block => block.format === 'cvis');
    assert.equal(blocks.length,3);
    const [copy,move,partial] = await Promise.all(blocks.map(block => prepareDiagram(block.source,block.format)));
    const before = JSON.parse(materializeDiagram(copy,{offsetX:0,offsetY:0}));
    const after = JSON.parse(materializeDiagram(copy,{offsetX:5,offsetY:10}));
    assert.deepEqual(before.body.children[0].children[0],after.body.children[0].children[0]);
    assert.notEqual(before.body.children[0].children[1].code,after.body.children[0].children[1].code);
    for (const stage of [0,1,2]) {
      const view = JSON.parse(materializeDiagram(move,{stage}));
      assert.equal(view.body.children[1].code,stage === 2 ? '1' : '0');
    }
    const moved = applyAction(partial,{moved:false},'finish');
    assert.equal(moved.moved,true);
    assert.equal(applyAction(partial,moved,'resetFrame').moved,false);
    for (const theme of ['light','dark']) {
      assert.notEqual(renderDiagramSvg(partial,theme,{moved:false}),renderDiagramSvg(partial,theme,moved));
    }
  }
});

test('borrowing tutorial distinguishes shared access, last use and owner moves', async () => {
  const { prepareDiagram } = await import('../../lib/prepare-diagram.ts');
  const { materializeDiagram } = await import('@cvolo/visuals');
  for (const locale of ['en', 'ru']) {
    const url = new URL('../../../src/content/main/' + locale + '/book/04-types/4-11-borrowing.md', import.meta.url);
    const blocks = extractDiagrams(await readFile(url,'utf8')).filter(block => block.format === 'cvis');
    assert.equal(blocks.length,3);
    const [shared,lastUse,owner] = await Promise.all(blocks.map(block => prepareDiagram(block.source,block.format)));
    for (const firstMutable of [false,true]) {
      for (const secondMutable of [false,true]) {
        const view = JSON.parse(materializeDiagram(shared,{firstMutable,secondMutable}));
        const conflict = firstMutable || secondMutable;
        assert.equal(view.body.children[2].title,locale === 'ru' ? (conflict ? 'Конфликт' : 'Допустимо') : (conflict ? 'Conflict' : 'Allowed'));
      }
    }
    for (const theme of ['light','dark']) {
      assert.notEqual(renderDiagramSvg(lastUse,theme,{laterUse:false}),renderDiagramSvg(lastUse,theme,{laterUse:true}));
      assert.notEqual(renderDiagramSvg(owner,theme,{activeBorrow:false}),renderDiagramSvg(owner,theme,{activeBorrow:true}));
    }
  }
});

test('collection tutorial demonstrates slice bounds, representation, accumulation and ownership', async () => {
  const { prepareDiagram } = await import('../../lib/prepare-diagram.ts');
  const { materializeDiagram, applyAction } = await import('@cvolo/visuals');
  for (const locale of ['en','ru']) {
    const read = async name => {
      const url = new URL('../../../src/content/main/' + locale + '/book/06-collections/' + name + '.md', import.meta.url);
      const blocks = extractDiagrams(await readFile(url,'utf8')).filter(block => block.format === 'cvis');
      assert.equal(blocks.length,2);
      return Promise.all(blocks.map(block => prepareDiagram(block.source,block.format)));
    };
    const [bounds,repr] = await read('6-1-slices');
    const [work,owner] = await read('6-2-dynamic-arrays');
    for (const selectedIndex of [0,1,2,3,4,5]) {
      const view = JSON.parse(materializeDiagram(bounds,{selectedIndex}));
      assert.equal(view.body.children[1].title,locale === 'ru' ? (selectedIndex < 3 ? 'Допустимый доступ' : 'Выход за границы') : (selectedIndex < 3 ? 'Valid access' : 'Out of bounds'));
    }
    for (const secondArray of [false,true]) {
      const view = JSON.parse(materializeDiagram(repr,{secondArray}));
      assert.equal(view.body.children[2].code,secondArray ? '75' : '45');
    }
    let state = {processed:0};
    for (let processed = 0; processed <= 5; processed++) {
      assert.equal(JSON.parse(materializeDiagram(work,state)).body.children[1].code,String(processed*(processed+1)));
      if (processed < 5) state = applyAction(work,state,'advance');
    }
    assert.equal(applyAction(work,state,'restart').processed,0);
    for (const theme of ['light','dark']) {
      assert.notEqual(renderDiagramSvg(owner,theme,{phase:0}),renderDiagramSvg(owner,theme,{phase:2}));
    }
  }
});

test('portable fences preserve explicit format aliases and ignore nested Markdown examples', async () => {
  const { extractVisualBlocks } = await import('../../lib/visual-fences.ts');
  const tick = String.fromCharCode(96).repeat(3);
  const source = 'diagram "Counter" { metric { title = "Value"; } }';
  const blocks = extractVisualBlocks([
    tick + '`markdown', tick + 'diagram cvis', source, tick, tick + '`',
    '~~~diagram format=CVIS', source, '~~~'
  ].join('\r\n'));
  assert.deepEqual(blocks, [{ kind: 'diagram', line: 6, source, format: 'cvis' }]);
  assert.throws(() => extractVisualBlocks(tick + 'diagram yaml\n' + tick), /expected diagram/);
});
