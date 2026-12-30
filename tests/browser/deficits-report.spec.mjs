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
  await expect(page.locator('#dr-wall-title')).toContainText('In 75 of 76 years, more governments ran a deficit than not');
  await expect(page.locator('.dr-marks span')).toHaveCount(3);
  await expect(page.locator('.dr-hero p')).toContainText('A deficit is one year’s shortfall. Debt is everything still owed.');
  await expect(page.locator('.dr-year.is-estimate')).toHaveCount(1);
  await expect(page.locator('.dr-year').last()).toHaveAttribute('aria-label', /2025: .*partly an IMF estimate/);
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
  await expect(page.locator('#dr-strip i')).toHaveCount(76);
  await expect(page.locator('#dr-strip .is-empty')).toHaveCount(45);
  await expect(page.locator('#dr-strip-note')).toContainText('No data before 1995');
  await page.locator('#dr-country').selectOption('JPN');
  await expect(page).toHaveURL(/country=JPN/);
  await expect(page.locator('#dr-country-summary')).toContainText('Japan, 1950–2025');
  await expect(page.locator('#dr-strip .is-empty')).toHaveCount(0);
  await expect(page.locator('#dr-country-detail')).toHaveValue('JPN');
  await expect(page.locator('#dr-debt-title')).toContainText('Japan: from yearly budgets to debt');
  await expect(page.locator('.dr-steps li')).toHaveCount(3);
  await expect(page.locator('.dr-steps .is-debt_2024')).toContainText('80%');
  await page.locator('#dr-country-detail').selectOption('ITA');
  await expect(page.locator('#dr-country-debt')).toHaveValue('ITA');
  await expect(page.locator('#dr-country')).toHaveValue('ITA');
  await expect(page.locator('#dr-country-title')).toContainText('Italy');
  await page.locator('.dr-year').first().focus();
  await expect(page.locator('.dr-readout')).toContainText('Italy:');
});

test('deficits report opens on the reader’s country and unfolds a linked study', async ({ page }) => {
  await page.route(data, r => r.fulfill({ json: fixture() }));
  await page.goto(route + '?lang=cs'); await ready(page);
  await expect(page.locator('#dr-country')).toHaveValue('CZE');
  await expect(page.locator('details.dr-study')).toHaveCount(6);
  await expect(page.locator('details.dr-study[open]')).toHaveCount(0);
  await expect(page.locator('details.dr-study .dr-verdict')).toHaveCount(6);
  await expect(page.locator('.dr-who strong:visible')).toHaveCount(6);
  await page.goto(route + '?lang=en#debt-growth'); await ready(page);
  await expect(page.locator('#dr-country')).toHaveValue('ITA');
  await expect(page.locator('#debt-growth')).toHaveAttribute('open', '');
  await expect(page.locator('#growth-debt svg')).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.locator('#two-measures svg')).toContainText('Kingdom');
  expect(await page.locator('#two-measures svg text').evaluateAll(nodes => nodes.filter(n => n.textContent.endsWith('…')).length)).toBe(0);
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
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
