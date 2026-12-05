import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeWikiLinks, parseCalloutHeader } from '../../../src/lib/docs/obsidian-markdown.ts';

test('Obsidian note links become portable Markdown links', () => {
  assert.equal(normalizeWikiLinks('[[Setup]]'), '[Setup](Setup.md)');
  assert.equal(normalizeWikiLinks('[[guide/Getting Started#Install here|Install]]'), '[Install](guide/Getting%20Started.md#Install%20here)');
  assert.equal(normalizeWikiLinks('[[Setup.md|Read]]'), '[Read](Setup.md)');
});

test('unsupported embeds, block references and literal code remain unchanged', () => {
  for (const source of ['![[image.png]]', '[[Note#^block]]', '`[[Note]]`', '\\[[Note]]', '[[#Heading]]']) {
    assert.equal(normalizeWikiLinks(source), source);
  }
});

test('Obsidian callouts support aliases, custom titles and collapsed state', () => {
  assert.deepEqual(parseCalloutHeader('[!NOTE]'), { kind: 'note', title: '', folded: false, collapsible: false });
  assert.deepEqual(parseCalloutHeader('[!danger]- Details'), { kind: 'caution', title: 'Details', folded: true, collapsible: true });
  assert.deepEqual(parseCalloutHeader('[!hint]+ Read this'), { kind: 'tip', title: 'Read this', folded: false, collapsible: true });
  assert.equal(parseCalloutHeader('[!unknown]'), null);
  assert.equal(parseCalloutHeader('Ordinary quote'), null);
});
