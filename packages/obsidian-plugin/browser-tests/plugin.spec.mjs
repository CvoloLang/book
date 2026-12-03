import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const dist = name => fileURLToPath(new URL('../dist/' + name, import.meta.url));

test.beforeEach(async ({ page }) => {
  await page.setContent('<main class="markdown-preview-view" id="one"><div id="a"></div><div id="b"></div><pre id="code"><code>val n = 2;\n</code></pre></main><main class="markdown-preview-view" id="two"><div id="c"></div></main>');
  await page.addStyleTag({ path: dist('styles.css') });
  await page.evaluate(() => {
    window.module = { exports: {} };
    window.exports = window.module.exports;
    window.children = new Map();
    window.require = name => {
      if (name !== 'obsidian') throw new Error('Unexpected dependency ' + name);
      return {
        getLanguage: () => 'en',
        Plugin: class {
          registerMarkdownCodeBlockProcessor(language, callback) { this.render = callback; }
          registerMarkdownPostProcessor(callback) { this.postprocess = callback; }
        },
        MarkdownRenderChild: class {
          constructor(el) { this.containerEl = el; }
        }
      };
    };
    HTMLElement.prototype.createDiv = function (options) {
      const div = document.createElement('div');
      div.className = options.cls;
      this.append(div);
      return div;
    };
  });
  await page.addScriptTag({ path: dist('main.js') });
  await page.evaluate(() => {
    window.plugin = new window.module.exports();
    window.plugin.onload();
    window.renderBlock = (id, source, opening = '```diagram') => {
      const el = document.getElementById(id);
      const context = {
        getSectionInfo: () => ({ text: opening, lineStart: 0, lineEnd: 0 }),
        addChild: child => { window.children.set(id, child); child.onload(); }
      };
      window.plugin.render(source, el, context);
    };
  });
});

test('shared state crosses blocks within one preview but not another', async ({ page }) => {
  const source = JSON.stringify({
    title: 'Shared counter',
    controls: [{ kind: 'number', id: 'n', label: 'Count', min: 0, max: 10, default: 2 }],
    shared: { scope: 'counter', controls: ['n'] },
    body: { kind: 'node', id: 'cell', title: 'Cell', inspector: { source: { block: 'sample', from: 1 } } }
  });
  await page.evaluate(source => {
    for (const id of ['a','b','c']) window.renderBlock(id, source);
    const pre = document.getElementById('code');
    window.plugin.postprocess(pre, {
      getSectionInfo: () => ({ text: '```cvolo visual-id=sample\nval n = 2;\n```', lineStart: 0, lineEnd: 2 }),
      addChild: child => { window.children.set('code', child); child.onload(); }
    });
  }, source);
  await expect(page.locator('#a svg[role="group"]')).toHaveCount(1);
  await expect(page.locator('#b [data-diagram-control="n"]')).toHaveValue('2');
  await page.locator('#a [data-diagram-number-step="1"]').click();
  await expect(page.locator('#a [data-diagram-control="n"]')).toHaveValue('3');
  await expect(page.locator('#b [data-diagram-control="n"]')).toHaveValue('3');
  await expect(page.locator('#c [data-diagram-control="n"]')).toHaveValue('2');
  await page.locator('#a [data-visual-inspect]').click();
  await expect(page.locator('#code [data-visual-code-line="1"]')).toHaveAttribute('data-visual-code-selected', '');
  await page.evaluate(() => {
    window.children.get('a').onunload();
    window.children.get('code').onunload();
  });
  await expect(page.locator('#code code')).toHaveText('val n = 2;');
  await expect(page.locator('#code [data-visual-code-line]')).toHaveCount(0);
  await page.locator('#b [data-diagram-number-step="1"]').click();
  await expect(page.locator('#b [data-diagram-control="n"]')).toHaveValue('4');
});

test('malformed diagrams display an error without disabling other blocks', async ({ page }) => {
  await page.evaluate(() => {
    window.renderBlock('a', '{invalid json');
    window.renderBlock('b', 'title = "Memory"\n[body]\nkind = "node"\ntitle = "Cell"', '```diagram toml');
  });
  await expect(page.locator('#a [role="alert"]')).toBeVisible();
  await expect(page.locator('#b svg[role="group"]')).toBeVisible();
});

test('highlights embedded and linked code offline and switches token colors with the theme', async ({ page }) => {
  const requests = [];
  await page.route('**/*', route => { requests.push(route.request().url()); return route.abort(); });
  await page.evaluate(() => {
    window.renderBlock('a', JSON.stringify({
      title: 'Code', body: { kind: 'code', language: 'cvolo', code: 'val n = 2;' }
    }));
    const pre = document.getElementById('code');
    window.plugin.postprocess(pre, {
      getSectionInfo: () => ({ text: '```cvolo visual-id=sample\nval n = 2;\n```', lineStart: 0, lineEnd: 2 }),
      addChild: child => { window.children.set('code', child); child.onload(); }
    });
  });
  await expect(page.locator('#a svg .book-code-token').first()).toBeVisible();
  const token = page.locator('#code .cvolo-visuals-token').first();
  await expect(token).toBeVisible();
  const light = await token.evaluate(el => getComputedStyle(el).color);
  await page.evaluate(() => document.body.classList.add('theme-dark'));
  await expect.poll(() => token.evaluate(el => getComputedStyle(el).color)).not.toBe(light);
  await expect(page.locator('#code code')).toHaveText('val n = 2;');
  expect(requests).toEqual([]);
});

test('unloading a pending diagram prevents late DOM insertion', async ({ page }) => {
  await page.evaluate(() => {
    window.renderBlock('a', JSON.stringify({ body: { kind: 'code', language: 'cvolo', code: 'val n = 2;' } }));
    window.children.get('a').onunload();
    window.renderBlock('b', JSON.stringify({ body: { kind: 'code', language: 'cvolo', code: 'val n = 2;' } }));
  });
  await expect(page.locator('#b svg .book-code-token').first()).toBeVisible();
  await expect(page.locator('#a figure')).toHaveCount(0);
});
