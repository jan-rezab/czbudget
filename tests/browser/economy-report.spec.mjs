import { test, expect } from '@playwright/test';
import { benchmark, fixture } from '../fixtures/economy-report.mjs';
const route = '/deep-dives/economy/', data = '**/data/economy/economy-deep-dive.v1.json', imf = '**/data/countries/profiles/sovereign-benchmark.v2.json';
const open = async (page, query, options) => {
  await page.route(data, r => r.fulfill({ json: fixture(options) }));
  await page.route(imf, r => r.fulfill({ json: benchmark(options) }));
  await page.goto(route + query);
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true');
};
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('economy report compares the two downturns and follows the chosen country', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await open(page, '?code=CZE&lang=en');
  await expect(page.locator('h1')).toHaveText('Government budgets worsened in all 17 countries in the 2009 and 2020 downturns');
  await expect(page.locator('#downturn-body tr')).toHaveCount(17);
  await expect(page.locator('#economy-readout')).toHaveText('Czechia 2020: economy −5.0%, balance from −1.0% to −6.0% of GDP');
  await expect(page.locator('#growth-chart.psd-shared-plot svg, #balance-chart.psd-shared-plot svg')).toHaveCount(2);
  await page.locator('#downturn-toggle [data-downturn="2009"]').click();
  await expect(page.locator('#economy-readout')).toContainText('Czechia 2009: economy −4.0%');
  await expect(page).toHaveURL(/downturn=2009/);
  await page.locator('#downturn-body [data-country="DEU"]').click();
  await expect(page.locator('#country-cycle-title')).toHaveText('Germany: growth and the budget balance');
  await expect(page.locator('#downturn-body .is-selected')).toContainText('Germany');
  await expect(page).toHaveURL(/code=DEU/);
  await page.locator('#cycle-chart [data-action="table"]').click();
  await expect(page.locator('#cycle-chart .psd-chart-panel')).toContainText('2009');
  expect(errors).toEqual([]);
});

test('economy report drops the headline claim when the data does not support it', async ({ page }) => {
  await open(page, '?code=CZE&lang=en', { sound: false });
  await expect(page.locator('h1')).toHaveText('Economic growth and budget balances in the 2009 and 2020 downturns');
});

test('economy report says when a country is missing and when a series has ended', async ({ page }) => {
  await open(page, '?code=HUN&lang=en');
  await expect(page.locator('#economy-notice')).toHaveText('Hungary is not among the 17 countries in this report. Showing Czechia.');
  await expect(page.locator('#economy-series-field')).toBeHidden();
  await page.locator('#economy-indicator').selectOption('central_bank_policy_rate', { force: true });
  await expect(page.locator('#explorer-stale')).toHaveText('The source has no values after December 1998.');
  await page.locator('#economy-indicator').selectOption('debt_service_ratio', { force: true });
  await expect(page.locator('#explorer-stale')).toBeHidden();
  await expect(page.locator('#economy-series-field')).toBeVisible();
  await expect(page.locator('#economy-series option')).toHaveText(['Companies outside finance, % of income', 'Households, % of income']);
});

test('economy report opens the closed methods section from a link', async ({ page }) => {
  await open(page, '?code=CZE&lang=en#coverage');
  await expect(page.locator('#method')).toHaveAttribute('open', '');
  await expect(page.locator('#coverage')).toBeInViewport();
});

test('economy report layout fits, reads in Czech and keeps its menu below the header', async ({ page }) => {
  await open(page, '?code=CZE&lang=cs');
  await expect(page.locator('h1')).toHaveText('Rozpočty všech 17 zemí se v krizích 2009 a 2020 zhoršily');
  await expect(page.locator('#balance-latest')).toHaveText('2025: −1,0\u00a0%');
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  await page.evaluate(() => document.querySelector('#explorer').scrollIntoView({ behavior: 'instant' }));
  const gap = () => page.evaluate(() => document.querySelector('.deep-topic-rail').getBoundingClientRect().top - document.querySelector('.site-header').getBoundingClientRect().bottom);
  await expect.poll(async () => Math.round(await gap())).toBeGreaterThanOrEqual(-1);
});

test('economy report splits the change into income and spending without claiming a rule', async ({ page }) => {
  await open(page, '?code=CZE&lang=en');
  await expect(page.locator('#money-title')).toHaveText('In 2020 spending rose in all 17 countries and income fell in 16');
  await expect(page.locator('#money-country')).toHaveText('Czechia 2020: income barely changed, spending rose');
  await expect(page.locator('.money-gap')).toContainText('30,000 per person (the deficit)');
  await expect(page.locator('#money-body tr')).toHaveCount(17);
  await page.locator('#money [data-downturn="2009"]').click();
  await expect(page.locator('#downturn-toggle [data-downturn="2009"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#money-country')).toHaveText('Czechia 2009: income fell, spending rose');
  await expect(page.locator('#ranking-scope')).toContainText('The economy still grew in: POL');
  await page.locator('#money-chart [data-action="table"]').click();
  await expect(page.locator('#money-chart .psd-chart-panel tbody tr')).toHaveCount(17);
});

test('economy report marks IMF estimates and names the edition', async ({ page }) => {
  await open(page, '?code=JPN&lang=en');
  await expect(page.locator('#balance-latest')).toHaveText('2025: −1.0% (estimate)');
  await expect(page.locator('#estimate-key')).toBeVisible();
  await expect(page.locator('#overview .economy-source')).toContainText('October 2026');
  await page.locator('#economy-indicator').selectOption('gross_debt_pct_gdp', { force: true });
  await expect(page.locator('#imf-edition')).toBeVisible();
  await expect(page.locator('#series-meta')).toContainText('April 2026');
});
