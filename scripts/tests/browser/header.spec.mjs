import { test, expect } from '@playwright/test';

for (const lang of ['en', 'ru']) {
  test('header fits desktop and compact layouts without wrapping (' + lang + ')', async ({ page }) => {
    await page.goto('/' + lang + '/main/docs/advanced/03-option-nullability/');
    const header = page.locator('header').first();
    const navigation = header.locator('nav');
    const search = header.locator('[data-open-search]');
    const menu = header.locator('[aria-controls="mobile-site-menu"]');
    await expect(header.locator('a[href*="/visuals/"]')).toHaveCount(0);
    for (const width of [390, 1024, 1279, 1280, 1440, 1536, 1600]) {
      await page.setViewportSize({ width, height: 900 });
      if (width < 1280) {
        await expect(navigation).toBeHidden();
        await expect(menu).toBeVisible();
      } else {
        await expect(navigation).toBeVisible();
        await expect(menu).toBeHidden();
        await expect(navigation.locator('a')).toHaveCount(5);
      }
      await expect(search).toBeVisible();
      const layout = await header.evaluate(element => {
        const bounds = element.getBoundingClientRect();
        const items = [...element.querySelectorAll('nav a, button, :scope > div > a')].filter(item => item.getClientRects().length);
        return {
          overflow: element.scrollWidth > element.clientWidth + 1,
          outside: items.some(item => {
            const rect = item.getBoundingClientRect();
            return rect.left < bounds.left - 1 || rect.right > bounds.right + 1 || rect.top < bounds.top - 1 || rect.bottom > bounds.bottom + 1;
          }),
          wrapped: [...element.querySelectorAll('nav a, [data-open-search] span')].filter(item => item.getClientRects().length).some(item => {
            const range = document.createRange();
            range.selectNodeContents(item);
            return range.getClientRects().length > 1;
          })
        };
      });
      expect(layout, 'header at ' + width + 'px').toEqual({ overflow: false, outside: false, wrapped: false });
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await menu.click();
    const dialog = page.locator('#mobile-site-menu');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('nav a')).toHaveCount(5);
    await expect(dialog.locator('a[href*="/visuals/"]')).toHaveCount(0);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(dialog).toBeHidden();
    await search.click();
    await expect(page.getByRole('dialog').filter({ visible: true })).toBeVisible();
  });
}
