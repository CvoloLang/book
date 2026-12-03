import { test, expect } from '@playwright/test';

for (const locale of ['ru', 'en']) {
  test(locale + ': unsafe union fields select the same four-byte region', async ({ page }) => {
    await page.goto('/' + locale + '/main/docs/book/11-low-level/11-4-unsafe-unions');
    await expect(page.locator('article[data-visuals-ready]')).toBeVisible();
    const diagram = page.locator('article .book-diagram').first();
    const segment = key => diagram.locator('[data-visual-key="segment:' + key + '"]');
    const region = segment('union:shared');
    await expect(region).toContainText('Integer');
    const originalWidth = await region.locator('rect').first().getAttribute('width');
    await diagram.locator('label:has(input[data-diagram-control="field"][value="1"])').click();
    await expect(region).toContainText('Floating');
    await expect(region.locator('rect').first()).toHaveAttribute('width', originalWidth);
    await expect(segment('struct:floating')).toBeVisible();
    await expect(diagram.locator('[data-visual-key="element:offset"]')).toContainText('4');
    await expect(diagram.locator('[data-visual-key="element:unionoffset"]')).toContainText('0');
  });

  test(locale + ': project file structure expands and collapses', async ({ page }) => {
    await page.goto('/' + locale + '/main/docs/book/13-projects/13-2-creating-projects');
    await expect(page.locator('article[data-visuals-ready]')).toBeVisible();
    const diagram = page.locator('article .book-diagram').first();
    const toggle = diagram.locator('input[data-diagram-control="expanded"]');
    const svg = diagram.locator('.book-diagram-scroll > svg');
    await expect(svg).toContainText('Geometry.cvl');
    await toggle.uncheck();
    await expect(svg).not.toContainText('Geometry.cvl');
    await toggle.check();
    await expect(svg).toContainText('Geometry.cvl');
  });
}
