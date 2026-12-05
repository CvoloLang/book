import { test, expect } from '@playwright/test';

const figure = (page, index = 0) => page.locator('article .book-diagram').nth(index);
const svg = diagram => diagram.locator('.book-diagram-scroll > svg');
const action = (diagram, id) => diagram.locator('[data-diagram-action="' + id + '"]');
const element = (diagram, id) => svg(diagram).locator('[data-visual-key="element:' + id + '"]');

async function openArticle(page, locale, article) {
  await page.goto('/' + locale + '/main/docs/book/' + article);
  await expect(page.locator('article[data-visuals-ready]')).toBeVisible({ timeout: 15000 });
}

for (const locale of ['ru', 'en']) {
  test(locale + ': slice selection changes the inspected element without changing length', async ({ page }) => {
    await openArticle(page, locale, '06-collections/6-1-slices');
    const diagram = figure(page);
    await expect(svg(diagram)).toContainText('events[0]');
    await diagram.locator('label:has(input[data-diagram-control="index"][value="2"])').click();
    await expect(svg(diagram)).toContainText('events[2]');
    await expect(element(diagram, 'element0')).toContainText('10');
    await expect(element(diagram, 'element2')).toContainText('20');
  });

  test(locale + ': collection models update independently and enforce empty boundaries', async ({ page }) => {
    await openArticle(page, locale, '06-collections/6-6-collection-models');
    await expect(page.locator('article .book-diagram')).toHaveCount(5);
    const list = figure(page, 0);
    const stack = figure(page, 1);
    const queue = figure(page, 2);
    const deque = figure(page, 3);

    await action(list, 'insert').click();
    await expect(element(list, 'slot-1')).toContainText('40');
    await expect(element(list, 'slot-2')).toContainText('20');
    await action(stack, 'push').click();
    await expect(element(stack, 'slot-3')).toContainText('40');
    await action(stack, 'pop').click();
    await expect(element(stack, 'slot-3')).toHaveCount(0);
    await expect(element(list, 'slot-3')).toContainText('30');

    await action(queue, 'dequeue').click();
    await expect(element(queue, 'queue-0')).toHaveCount(0);
    await expect(element(queue, 'queue-1')).toContainText('20');
    await action(queue, 'clear').click();
    await expect(action(queue, 'dequeue')).toBeDisabled();

    await action(deque, 'pushFront').click();
    await expect(element(deque, 'slot-0')).toContainText('40');
    await action(deque, 'popBack').click();
    await expect(element(deque, 'slot-3')).toHaveCount(0);
    await action(deque, 'clear').click();
    await expect(action(deque, 'popFront')).toBeDisabled();
    await expect(action(deque, 'popBack')).toBeDisabled();
  });

  test(locale + ': ownership transfer changes only the owner', async ({ page }) => {
    await openArticle(page, locale, '04-types/4-10-ownership');
    const copy = figure(page, 0);
    const move = figure(page, 1);
    await copy.locator('[data-diagram-step="1"]').click();
    await expect(element(copy, 'original')).toBeVisible();
    await expect(element(copy, 'copy')).toBeVisible();
    await move.locator('[data-diagram-step="1"]').click();
    await expect(element(move, 'source')).toHaveCount(0);
    await expect(element(move, 'destination')).toBeVisible();
  });
}
