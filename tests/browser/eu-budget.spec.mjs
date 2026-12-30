import { test, expect } from '@playwright/test';

// Small synthetic data set: one country that gets more, one that pays more, one that hosts the EU's own offices.
const heading = (code, label, amount, ngeu = 0) => ({ code, label_cs: label, label_en: label, amount_m_eur: amount, mff_spending_m_eur: amount - ngeu, ngeu_spending_m_eur: ngeu,
  programmes: [{ code: `${code}.1`, label_cs: `${label} program`, label_en: `${label} programme`, amount_m_eur: amount, mff_spending_m_eur: amount - ngeu, ngeu_spending_m_eur: ngeu, source_cells: { mff: "'2024'!A1" } }] });
const row = (year, headings, paid, gni) => {
  const spent = headings.reduce((sum, item) => sum + item.amount_m_eur, 0), ngeu = headings.reduce((sum, item) => sum + item.ngeu_spending_m_eur, 0);
  return { year, allocated_spending_m_eur: spent, mff_spending_m_eur: spent - ngeu, ngeu_spending_m_eur: ngeu, national_contribution_m_eur: paid, total_own_resources_m_eur: paid + 300,
    traditional_own_resources_m_eur: 300, gni_m_eur: gni, accounting_difference_m_eur: spent - paid, spending_breakdown: headings };
};
const countries = [
  ['CZE', 'CZ', 'Česko', 'Czechia', 2004, year => row(year, [heading('2', 'Cohesion', 4000, 1000), heading('3', 'Farming', 1500), heading('5', 'Security', 12), heading('6', 'Neighbourhood', 2)], 2000, 300000)],
  ['DEU', 'DE', 'Německo', 'Germany', 1958, year => row(year, [heading('2', 'Cohesion', 7000), heading('3', 'Farming', 5000)], 29000, 4400000)],
  ['BEL', 'BE', 'Belgie', 'Belgium', 1958, year => row(year, [heading('7', 'Administration', 7000), heading('2', 'Cohesion', 3000)], 4600, 600000)],
].map(([iso3, eu_code, name_cs, name_en, member_since, make]) => ({ iso3, eu_code, name_cs, name_en, member_since, series: Array.from({ length: 21 }, (_, index) => make(2004 + index)) }));
test.beforeEach(async ({ page }) => {
  // The whole-EU accounts come from the published file; only the country figures are synthetic.
  await page.route('**/data/eu-budget-flows.v1.json', async route => {
    const published = await (await route.fetch()).json();
    await route.fulfill({ json: { ...published, countries } });
  });
  await page.route('**/data/economy/eu-budget-flows-2025.v1.json', route => route.fulfill({ status: 404, body: '' }));
  // Population is GDP divided by GDP per person: 10, 80 and 12 million people here.
  const values = value => Array.from({ length: 20 }, (_, index) => ({ year: 2005 + index, value }));
  await page.route('**/data/countries/profiles/sovereign-benchmark-slim.v2.json', route => route.fulfill({ json: { series: [['CZE', 300], ['DEU', 4000], ['BEL', 600]].map(([country_code, gdp]) => ({
    country_code, metrics: { nominal_gdp_usd_bn: { values: values(gdp) }, gdp_per_capita_usd: { values: values({ CZE: 30000, DEU: 50000, BEL: 50000 }[country_code]) } } })) } }));
});

test('EU budget report states the finding, ranks countries and follows the chosen one', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/deep-dives/eu-budget/?code=CZE&lang=en');
  await expect(page.locator('h1')).toHaveText('The EU spent €5.51bn in Czechia in 2024. Czechia paid in €2.00bn.');
  await expect(page.locator('#comparison-title')).toHaveText('EU spending was higher than the country’s payment in 2 of 3 countries');
  await expect(page.locator('#eu-ranking button')).toHaveCount(3);
  await expect(page.locator('[data-eu-rank="CZE"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#eu-history-chart svg')).toBeVisible();
  await expect(page.locator('.eu-small-headings summary').first()).toContainText('€14m');
  await expect(page.locator('#eu-flow-scale')).toHaveText('+€351 per person · +1.17% of national income');
  await expect(page.locator('.eu-flow-meaning')).toContainText('only money in and money out');
  await expect(page.locator('#eu-customs-copy')).toContainText('the difference would be +€3.21bn');
  await expect(page.locator('#eu-recovery-copy')).toContainText('the difference would be +€2.51bn');
  await page.locator('[data-eu-rank="DEU"]').click();
  await expect(page.locator('h1')).toContainText('Germany paid €29.0bn into the EU budget');
  await expect(page.locator('#eu-country')).toHaveValue('DEU');
  await expect(page).toHaveURL(/code=DEU/);
  await expect(page.locator('[data-eu-rank="DEU"]')).toBeFocused();
  await page.locator('[data-eu-unit="gni"]').click();
  await expect(page.locator('[data-eu-rank="DEU"]')).toContainText('−0.39%');
  await expect(page).toHaveURL(/unit=gni/);
  await page.locator('[data-eu-unit="person"]').click();
  await expect(page.locator('[data-eu-rank="DEU"]')).toContainText('−€213');
  await expect(page.locator('#comparison-note')).toContainText('GDP divided by GDP per person');
  await page.locator('#eu-recovery-toggle').uncheck();
  await expect(page.locator('#comparison-title')).toContainText('Without recovery money');
  await page.locator('[data-eu-rank="CZE"]').click();
  await expect(page.locator('[data-eu-rank="CZE"]')).toContainText('+€251');
  await page.locator('[data-eu-history-unit="gni"]').click();
  await expect(page.locator('#history-title')).toHaveText('As a share of national income, EU spending in Czechia was highest in 2004, at 1.84%');
  await expect(page).toHaveURL(/recovery=0/);
  expect(errors).toEqual([]);
});

test('EU budget report layout fits, keeps its section rail sticky and reads in Czech', async ({ page }) => {
  await page.goto('/deep-dives/eu-budget/?code=BEL&lang=cs');
  await expect(page.locator('h1')).toContainText('utratila EU');
  await expect(page.locator('#eu-flow-bars')).toContainText('vlastní instituce a zaměstnance EU');
  await expect(page.locator('#eu-history-chart svg')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(() => scrollTo({ top: document.querySelector('#breakdown').offsetTop, behavior: 'instant' }));
  const [rail, header] = await page.evaluate(() => [document.querySelector('.eu-rail'), document.querySelector('.topbar, header')].map(node => node.getBoundingClientRect()).map(({ top, bottom }) => ({ top, bottom })));
  expect(rail.top).toBeGreaterThanOrEqual(header.bottom - 2);
  expect(rail.top).toBeLessThan(200);
});

test('EU budget report stays readable when population data is missing', async ({ page }) => {
  await page.route('**/data/countries/profiles/sovereign-benchmark-slim.v2.json', route => route.fulfill({ status: 503, body: '' }));
  await page.goto('/deep-dives/eu-budget/?code=CZE&lang=en&unit=person');
  await expect(page.locator('#eu-flow-scale')).toHaveText('+1.17% of national income');
  await expect(page.locator('#eu-ranking')).toContainText('Population data could not be loaded');
  await page.locator('[data-eu-unit="eur"]').click();
  await expect(page.locator('#eu-ranking button')).toHaveCount(3);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#eu-country-download').click()]);
  expect(download.suggestedFilename()).toBe('eu-budget-countries-by-year.csv');
});
