import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { buildContent } from '../../packages/book-core/build-content.mjs';

async function project(t, title, lang, version, section) {
  const root = await mkdtemp(path.join(tmpdir(), 'book-core-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const put = async (relative, content) => {
    const file = path.join(root, relative);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content);
  };
  await put('config/book.toml', [
    'title = "' + title + '"',
    'site_name = "' + title + '"',
    'default_language = "' + lang + '"',
    '[[languages]]',
    'id = "' + lang + '"',
    '[[sections]]',
    'id = "' + section + '"',
    'title_' + lang + ' = "Guide"'
  ].join('\n'));
  await put('config/versions.toml', 'default = "' + version + '"\n[[versions]]\nid = "' + version + '"');
  const folder = 'notes/' + version + '/' + lang + '/' + section + '/intro/';
  await put(folder + 'index.md', '# Introduction\n\n## Setup\n\nHello.');
  await put(folder + 'diagram.png', 'image fixture');
  await put(folder + 'usage.md', '# Usage\n\n[[intro|Introduction]]\n\n> [!tip]+ Shared notes\n> Independent project.\n\n![[diagram.png]]');
  await put(folder + 'chapter.toml', 'order = 1\npages = ["usage"]');
  return { root, contentDir: path.join(root, 'notes'), generatedDir: path.join(root, 'output'), staticDir: path.join(root, 'public') };
}

test('independent projects build concurrently without leaking configuration', async t => {
  const a = await project(t, 'Atlas', 'en', 'stable', 'manual');
  const b = await project(t, 'Orion', 'de', 'next', 'guide');
  const stats = await Promise.all([buildContent(a), buildContent(b)]);
  assert.deepEqual(stats.map(s => s.contexts), [['stable/en'], ['next/de']]);
  for (const [project, title, key] of [[a, 'Atlas', 'stable/en/manual'], [b, 'Orion', 'next/de/guide']]) {
    const read = async name => JSON.parse(await readFile(path.join(project.generatedDir, name + '.json'), 'utf8'));
    const config = await read('site-config');
    assert.equal(config.site.title, title);
    assert.equal(config.site.logo, '');
    assert.equal(config.site.startSection, key.split('/').at(-1));
    assert.equal(config.home[key.split('/')[1]].title, title);
    const topics = await read('topics');
    assert.deepEqual(Object.keys(topics).sort(), [key + '/intro', key + '/intro/usage']);
    assert.equal(topics[key + '/intro'].next.slug, key.split('/').at(-1) + '/intro/usage');
    assert.equal(topics[key + '/intro/usage'].parentSlug, key.split('/').at(-1) + '/intro');
    assert.equal(topics[key + '/intro'].toc[0].id, 'setup');
    const index = JSON.parse(await readFile(path.join(project.staticDir, 'search-index.json'), 'utf8'));
    assert.equal(index.length, 2);
    const usage = index.find(entry => entry.slug.endsWith('/usage'));
    assert.match(usage.excerpt, /Introduction Shared notes Independent project/);
    assert.doesNotMatch(usage.excerpt, /\[\[|\[!tip\]|diagram\.png/);
    const assets = await read('assets');
    const context = key.split('/').slice(0, 2).join('/');
    const name = key.split('/').at(-1) + '/intro/diagram.png';
    assert.equal(assets[context][name], 'book-assets/' + context + '/' + name);
    assert.equal(await readFile(path.join(project.staticDir, assets[context][name]), 'utf8'), 'image fixture');
  }
});

test('packed core installs and builds outside the repository', async t => {
  const options = await project(t, 'External', 'en', 'stable', 'manual');
  const packageDir = fileURLToPath(new URL('../../packages/book-core/', import.meta.url));
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const run = (args) => execFileSync(npm, args, { cwd: options.root, encoding: 'utf8', shell: process.platform === 'win32' });
  const packed = JSON.parse(run(['pack', packageDir, '--json']));
  await writeFile(path.join(options.root, 'package.json'), '{"private":true,"type":"module"}');
  run(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', './' + packed[0].filename]);
  const script = "import { buildContent } from '@cvolo/book-core'; console.log(JSON.stringify(await buildContent(" + JSON.stringify(options) + ")));";
  await writeFile(path.join(options.root, 'build.mjs'), script);
  const stats = JSON.parse(execFileSync(process.execPath, ['build.mjs'], { cwd: options.root, encoding: 'utf8' }));
  assert.equal(stats.topics, 2);
  const cli = path.join(options.root, 'node_modules', '@cvolo', 'book-core', 'cli.mjs');
  const output = execFileSync(process.execPath, [cli, 'build', '--content', 'notes', '--generated', 'cli-output', '--static', 'cli-public'], { cwd: options.root, encoding: 'utf8' });
  assert.match(output, /Generated 2 topics/);
  assert.equal(JSON.parse(await readFile(path.join(options.root, 'cli-output', 'stats.json'), 'utf8')).topics, 2);
  assert.throws(() => execFileSync(process.execPath, [cli, 'invalid'], { cwd: options.root, stdio: 'pipe' }), error => error.status === 1);
  assert.equal(JSON.parse(await readFile(path.join(options.generatedDir, 'site-config.json'), 'utf8')).site.title, 'External');
});
