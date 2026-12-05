import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeWikiLinks } from '../../../src/lib/docs/obsidian-markdown.ts';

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
