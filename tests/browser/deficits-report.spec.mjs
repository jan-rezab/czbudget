import { test, expect } from '@playwright/test';
import { fixture } from '../fixtures/government-deficits.mjs';
const route = '/deep-dives/deficits/', data = '**/data/countries/profiles/government-deficits.v1.json';
const ready = page => expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('deficits report draws every chart, reads one year at a time and switches language', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.route(data, r => r.fulfill({ json: fixture() }));
  await page.goto(route + '?lang=en'); await ready(page);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('[data-dr-chart]')).toHaveCount(13);
  await expect(page.locator('[data-dr-chart] [data-chart-slug]')).toHaveCount(13);
  await expect(page.locator('.dr-grid i')).toHaveCount(76 * 40);
  await expect(page.locator('.dr-readout')).toContainText('Fewest deficits: 2006, 10 of 40');
  const first = page.locator('.dr-year').first();
  await first.focus(); await expect(page.locator('.dr-readout')).toContainText('1950: 25 of 40 governments in deficit');
  await page.keyboard.press('ArrowRight'); await expect(page.locator('.dr-readout')).toContainText('1951:');
  await expect(page.locator('.dr-year').nth(1)).toBeFocused();
  await page.keyboard.press('Escape'); await expect(page.locator('.dr-readout')).toContainText('Fewest deficits');
  await page.locator('#every-budget [data-action="table"]').click();
  await expect(page.locator('#every-budget .psd-chart-panel')).toContainText('2006');
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  await page.locator('.lang-switch [data-lang="cs"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'cs');
  await expect(page).toHaveURL(/lang=cs/);
  await expect(page.locator('.dr-readout')).toContainText('Nejméně schodků: 2006');
  await expect(page.locator('.lang-switch [data-lang="cs"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-dr-chart] [data-chart-slug]')).toHaveCount(13);
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('deficits report keeps the chosen country in the address', async ({ page }) => {
  await page.route(data, r => r.fulfill({ json: fixture() }));
  await page.goto(route + '?lang=en&country=CZE'); await ready(page);
  await expect(page.locator('#dr-country')).toHaveValue('CZE');
  await expect(page.locator('#dr-country-summary')).toContainText('1995–2025');
  await page.locator('#dr-country').selectOption('JPN');
  await expect(page).toHaveURL(/country=JPN/);
  await expect(page.locator('#dr-country-summary')).toContainText('Japan, 1950–2025');
});

test('deficits report explains a failed load and recovers', async ({ page }) => {
  let calls = 0;
  await page.route(data, r => ++calls === 1 ? r.fulfill({ status: 503, body: 'unavailable' }) : r.fulfill({ json: fixture() }));
  await page.goto(route + '?lang=en');
  await expect(page.locator('#dr-status')).toContainText('The data did not load');
  await expect(page.locator('#references')).toBeVisible();
  await page.locator('#dr-status button').click(); await ready(page);
  await expect(page.locator('#dr-status')).toBeHidden();
});
