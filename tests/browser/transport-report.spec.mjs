import { test, expect } from '@playwright/test';
const route = '/deep-dives/transportation/', BROKEN = /\b(undefined|NaN|null|Infinity)\b/;
const open = async (page, query) => { await page.goto(`${route}?${query}`); await expect(page.locator('#country-function-transport')).toHaveAttribute('data-ready', 'true'); };
const published = async (page, name) => (await (await page.request.get(`/data/countries/profiles/${name}.v2.json`)).json()).countries;
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const scrollTo = (page, id) => page.evaluate(target => document.querySelector(target).scrollIntoView({ block: 'start', behavior: 'instant' }), id);

test('transport report states the finding, ranks every comparable country and follows the picker', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  const countries = await published(page, 'country-functional-budgets');
  const ranked = Object.values(countries).filter(country => country.scope === 'general_government').length;
  await open(page, 'code=CZE&lang=en');
  const heading = page.locator('#tr-title');
  await expect(heading).toHaveText(`Czechia spends 3.6% of GDP on transport, the third-highest share of ${ranked} countries`);
  await expect(page.locator('.tr-rank')).toHaveCount(ranked);
  await expect(page.locator('.tr-rank.is-selected')).toHaveAttribute('data-code', 'CZE');
  await expect(page.locator('#country-function-transport .transport-spending-panel')).toBeVisible();
  await expect(page.locator('#tr-facts a')).toHaveCount(3);
  await expect(page.locator('#tr-facts')).toContainText('127.8 of 291.4 bn CZK');
  await expect(page.locator('#tr-facts')).toContainText('€2.78bn vs €1.42bn');
  await expect(page.locator('#tr-balance-title')).toHaveText('Investment gets about twice as much as upkeep');
  // Two different totals for transport on one page need a reason.
  await expect(page.locator('#tr-balance-note')).toContainText('smaller than total transport spending');
  await expect(page.locator('#tr-intro')).toContainText('all public spending on roads, railways and other transport');
  await expect(page.locator('#tr-ranking-note')).toContainText('Provisional: Belgium, France, Germany');
  // The levels overlap, and the page has to say so.
  await expect(page.locator('#tr-levels-note')).toContainText('12.8 bn CZK more than the total');
  await expect(page.locator('#tr-network')).toContainText('€6,800');
  await expect(page.locator('#tr-network')).toContainText('€56,700');
  await expect(page.locator('#tr-motorway-table tbody tr')).toHaveCount(10);
  await expect(page.locator('#compare-spending tbody tr')).toHaveCount(Object.keys(countries).length);
  await expect(page.locator('#country-function-transport details[open]')).toHaveCount(0);
  expect(await noOverflow(page)).toBeLessThanOrEqual(0);

  await page.locator('#deep-dive-country').selectOption('POL');
  await expect(page).toHaveURL(/code=POL/);
  await expect(heading).toContainText('Poland spends');
  await expect(page.locator('#tr-facts')).toContainText('1,888 km');
  await expect(page.locator('.tr-rank.is-selected')).toHaveAttribute('data-code', 'POL');
  await page.locator('.tr-rank[data-code="LVA"]').click();
  await expect(page).toHaveURL(/code=LVA/);
  await expect(page.locator('#deep-dive-country')).toHaveValue('LVA');
  await expect(heading).toContainText('the highest share');
  await expect(page.locator('main')).not.toContainText(BROKEN, { useInnerText: true });
  expect(errors).toEqual([]);
});

test('the ranking reads by hover, focus and arrow keys, and as a table', async ({ page }) => {
  await open(page, 'code=CZE&lang=en');
  const readout = page.locator('.tr-readout');
  await expect(readout).toHaveText('Czechia: 3.6% of GDP, 3rd of 34');
  if (await page.locator('.tr-more').isVisible()) await page.locator('.tr-more').click();
  await page.locator('.tr-rank[data-code="DEU"]').hover();
  await expect(readout).toContainText('provisional');
  await page.locator('.tr-rank[data-code="HUN"]').hover();
  await expect(readout).toContainText('Hungary');
  await page.locator('.tr-rank.is-selected').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.tr-rank[data-code="HUN"]')).toBeFocused();
  await expect(readout).toContainText('Hungary: 3.8% of GDP, 2nd of 34');
  await page.keyboard.press('Escape');
  await expect(readout).toContainText('Czechia');
  await page.locator('[data-tr-chart="ranking"] [data-action="table"]').click();
  await expect(page.locator('[data-tr-chart="ranking"] .psd-chart-panel')).toContainText('Latvia');
});

test('motorway growth never crosses a change in counting', async ({ page }) => {
  await open(page, 'code=CZE&lang=en');
  await expect(page.locator('#tr-motorway-note')).toContainText('+21.5% since 2016');
  await expect(page.locator('#tr-motorway-note')).toContainText('Eurostat marks a break in the series in 2016');
  await expect(page.locator('main')).not.toContainText('91.5');
  // Eurostat marks a break in Switzerland in 2020, so its five-year change stays empty.
  await expect(page.locator('#tr-motorway-table tr', { hasText: 'Switzerland' }).locator('td').nth(3)).toHaveText('—');
  await expect(page.locator('#tr-motorway-table tbody tr').last()).toContainText('United States (Interstate only)');
  await page.goto('/country.html?code=CZE&lang=en');
  const growth = page.locator('#transportation .transport-kpis article').nth(4);
  await expect(growth).toContainText('21.5'); await expect(growth).toContainText('2016 → 2024');
});

test('countries with other scopes or missing data say so', async ({ page }) => {
  await open(page, 'code=USA&lang=en');
  await expect(page.locator('#tr-title')).toHaveText('The US federal budget spends 0.5% of GDP on transport');
  await expect(page.locator('.tr-rank.is-selected')).toHaveCount(0);
  await expect(page.locator('.tr-readout')).toContainText('not ranked');
  await expect(page.locator('#tr-intro')).toContainText('federal budget only');
  await open(page, 'code=BRA&lang=en');
  await expect(page.locator('#tr-title')).toHaveText('No comparable transport spending for Brazil yet');
  await expect(page.locator('#trend .tr-figure')).toBeHidden();
  await expect(page.locator('#tr-budget')).toBeHidden();
  await expect(page.locator('main')).not.toContainText(BROKEN, { useInnerText: true });
  // Every printed part of the bars shows its whole figure.
  await open(page, 'code=CHE&lang=en');
  await expect(page.locator('.tr-stack .is-narrow b')).toHaveText('0.53');
  expect(await page.locator('.tr-stack div i:not(.is-narrow)').evaluateAll(parts => parts.filter(part => part.scrollWidth > part.clientWidth).length)).toBe(0);
  await open(page, 'code=DEU&lang=en');
  await expect(page.locator('#tr-balance-title')).toHaveText('Upkeep spending is missing');
  await expect(page.locator('#tr-network')).toContainText('old figure, not comparable');
});

test('one country picker is on screen at a time and the section bar clears the header', async ({ page }) => {
  await open(page, 'code=CZE&lang=en');
  const sticky = page.locator('.deep-sticky-filter');
  await expect(sticky).toBeHidden();
  await scrollTo(page, '#build-maintain');
  await expect(sticky).toBeVisible();
  const rail = await page.locator('.deep-topic-rail').boundingBox(), header = await page.locator('psd-site-header .site-header').boundingBox();
  expect(rail.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
  await sticky.locator('select').selectOption('SWE');
  await expect(page.locator('#tr-title')).toContainText('Sweden');
  await expect(page.locator('#tr-balance-title')).toBeInViewport();
});

test('transport report is Czech throughout and recovers from a failed load', async ({ page }) => {
  await open(page, 'code=CZE&lang=cs');
  await expect(page.locator('#tr-title')).toHaveText(/^Česko vydává na dopravu 3,6\s%\sHDP, třetí nejvyšší podíl z 34 zemí$/);
  await expect(page.locator('main')).not.toContainText(/motorway|transport spending|upkeep|construction project|open data/i, { useInnerText: true });
  await expect(page.locator('main')).not.toContainText(BROKEN, { useInnerText: true });
  let calls = 0;
  await page.route('**/data/transport-performance.v1.json', r => ++calls === 1 ? r.fulfill({ status: 503, body: 'unavailable' }) : r.fallback());
  await page.goto(`${route}?code=CZE&lang=en`);
  await expect(page.locator('#tr-status')).toContainText('The data did not load');
  await page.locator('#tr-status button').click();
  await expect(page.locator('#tr-title')).toContainText('Czechia spends');
  await expect(page.locator('#tr-status')).toBeHidden();
});
