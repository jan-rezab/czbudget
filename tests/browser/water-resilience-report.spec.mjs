import { test, expect } from '@playwright/test';
const route = '/deep-dives/water-resilience/';
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const blocks = row => row.evaluate(node => [...node.querySelectorAll('.wr-blocks i')].reduce((sum, block) =>
  sum + (block.classList.contains('part') ? parseFloat(block.style.getPropertyValue('--fill')) / 100 : 1), 0));

for (const lang of ['cs', 'en']) test(`water report compares restored wetland per land area and marks the missing Czech total · ${lang}`, async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${route}?lang=${lang}`);
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
  await expect(page.locator('h1')).toContainText('Czechia has no national count of restored wetland', { useInnerText: false });
  const rows = page.locator('#chart .wr-row');
  await expect(rows).toHaveCount(5);
  await expect(rows.first().locator('.wr-none')).toContainText(lang === 'en' ? 'No national total found' : 'Národní součet jsme nenašli');
  // The blocks must draw the same hectares per 100 km² as the printed label.
  for (const [index, value] of [[1, 19.7], [2, 19.1], [3, 1.2], [4, 0.9]]) {
    await expect(rows.nth(index).locator('b')).toContainText(lang === 'en' ? `${value}` : `${value}`.replace('.', ','));
    expect(await blocks(rows.nth(index))).toBeCloseTo(value, 1);
  }
  await expect(page.locator('#scale .wr-ten')).toHaveCount(3);
  for (const grid of await page.locator('#scale .wr-ten').all()) await expect(grid.locator('i')).toHaveCount(100);
  await expect(page.locator('.wr-known tbody tr')).toHaveCount(3);
  await expect(page.locator(`main .wr-${lang === 'en' ? 'cs' : 'en'}:visible`)).toHaveCount(0);
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('water report jump links clear the header, the programme table opens and downloads', async ({ page }) => {
  await page.goto(`${route}?lang=en`);
  for (const link of await page.locator('.wr-rail a').all()) {
    const target = page.locator(`${await link.getAttribute('href')} h2`);
    await link.click();
    await expect(target).toBeInViewport();
    await expect.poll(() => target.evaluate(node => node.getBoundingClientRect().top
      - document.querySelector('psd-site-header .site-header').getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(0);
  }
  await page.locator('.wr-more summary').click();
  await expect(page.locator('.wr-more tbody tr:visible')).toHaveCount(10);
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.wr-csv').click()]);
  expect(download.suggestedFilename()).toBe('water-restoration-programmes.csv');
});
