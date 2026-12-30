import { test, expect } from '@playwright/test';
import { serveIndustry } from '../fixtures/industry.mjs';

const route = '/deep-dives/industry/';
const wide = page => page.viewportSize().width > 780;
const rows = page => page.locator('#industry-ranked-chart [data-series]');
const line = page => page.locator('.industry-line [data-series="own"]');

test.beforeEach(async ({ page }) => { await serveIndustry(page); });

test('industry opens on the finding, with the count of growing industries', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${route}?lang=en`);
  await expect(page.locator('h1')).toHaveText('Czech industry produced 6.2% more in September 2026 than a year earlier');
  await expect(page.locator('#industry-breadth p')).toHaveText('17 of 26 industries grew, 9 shrank');
  await expect(page.locator('.lang-switch [data-lang="en"]')).toHaveClass(/active/);
  await expect(page.locator('.industry-tiles i')).toHaveCount(26);
  await expect(page.locator('.industry-tiles .is-up')).toHaveCount(17);
  expect(new URL(page.url()).searchParams.get('channel')).toBe('eurostat');
  await expect(page.locator('#industry-options')).not.toHaveAttribute('open', '');
  await expect(page.locator('#industry-trend-chart h2')).toHaveText('Total industry: fastest growth in the series, which starts in January 2010');
  await expect(page.locator('#industry-facts')).toContainText('Volume of output, price changes removed · adjusted for working days, not for seasons · July 2026 missing');
  await expect(page.locator('#industry-trend-note')).toContainText('July 2026 is missing from our data: on 7 September 2026 we downloaded the series up to June 2026, and on 1 December 2026 only the periods from August 2026.');
  await page.locator('.lang-switch [data-lang="cs"]').click();
  await expect(page.locator('h1')).toHaveText('Český průmysl vyrobil v září 2026 o 6,2 % více než před rokem');
  await expect(page.locator('#industry-breadth p')).toHaveText('Rostlo 17 z 26 odvětví, klesalo 9');
  await expect(page.locator('#industry-sibling')).toHaveText('Uvnitř průmyslu: zisky, investice a kapacity →');
  expect(errors).toEqual([]);
});

test('industry layout fits the viewport and keeps the control bar clear of the header', async ({ page }) => {
  await page.goto(`${route}?lang=en`);
  await expect(line(page)).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  if (!wide(page)) return;
  expect((await page.locator('#industry-ranked-chart svg').boundingBox()).y).toBeLessThan(page.viewportSize().height);
  await page.evaluate(() => scrollTo(0, 500));
  await expect.poll(async () => page.evaluate(() => Math.round(document.querySelector('.industry-bar').getBoundingClientRect().top - document.querySelector('.site-header').getBoundingClientRect().bottom))).toBe(0);
});

test('industry ranking shows both ends, then every industry, and keeps rows compact in width', async ({ page }) => {
  await page.goto(`${route}?lang=en`);
  await expect(rows(page)).toHaveCount(13);
  await expect(page.locator('#industry-ranked-chart svg')).toContainText('14 industries in between');
  await page.locator('#industry-more').click();
  await expect(rows(page)).toHaveCount(27);
  await expect(page.locator('#industry-more')).toHaveText('Show fewer');
  await expect(page.locator('#industry-more')).toBeFocused();
  const box = await page.locator('#industry-ranked-chart svg').evaluate(svg => ({ width: svg.viewBox.baseVal.width, height: svg.viewBox.baseVal.height, shown: svg.getBoundingClientRect().width }));
  expect(box.width).toBeLessThanOrEqual(760);
  expect(Math.abs(box.width - box.shown)).toBeLessThan(2);
  expect(box.height).toBeLessThanOrEqual(27 * (wide(page) ? 26 : 32) + 50);
});

test('choosing an industry by mouse or keyboard redraws its line in place', async ({ page }) => {
  await page.goto(`${route}?lang=en`);
  await page.locator('#industry-more').click();
  const motor = rows(page).filter({ hasText: 'Motor vehicles' });
  await motor.focus();
  const before = await page.evaluate(() => scrollY);
  await page.keyboard.press('Enter');
  await expect(page.locator('#industry-trend-chart h2')).toContainText('Motor vehicles');
  await expect(motor).toHaveAttribute('aria-pressed', 'true');
  await expect(motor).toBeFocused();
  await expect(page).toHaveURL(/series=CZE-eurostat-C29/);
  if (wide(page) && before === 0) expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('the trend starts in 2023, opens to 2010 and compares with the EU 27', async ({ page }) => {
  await page.goto(`${route}?lang=en`);
  await expect(page.locator('.industry-history-range')).toContainText('January 2023 – September 2026');
  if (!wide(page)) await page.locator('[data-action="compare"]').click();
  await expect(page.locator('.industry-line-key')).toContainText('EU 27 -0.8%');
  await expect(page.locator('.industry-line [data-series="eu"]')).toBeAttached();
  await page.locator('[data-action="history"]').click();
  await expect(page.locator('.industry-history-range')).toContainText('January 2010');
  await page.locator('.industry-line [data-point="0"]').focus();
  await expect(page.locator('.industry-line [role="status"]')).toContainText('Jan 2010');
  await page.locator('#industry-trend-chart [data-action="table"]').click();
  await expect(page.locator('#industry-trend-chart .psd-chart-table')).toContainText('Total industry (EU 27)');
});

test('data options change the measure and stay in the URL', async ({ page }) => {
  await page.goto(`${route}?lang=en&measure=index&frequency=M&channel=eurostat`);
  await expect(page.locator('h1')).toHaveText('Czech industry produced 6.2% more in September 2026 than a year earlier');
  await expect(page.locator('#industry-breadth')).toBeHidden();
  await expect(page.locator('#industry-ranking-title')).toHaveText('Output by industry compared with 2021');
  await expect(page.locator('.industry-history-range')).toContainText('Index, 2021 average = 100');
  await expect(page.locator('.industry-line [data-series="own"]')).toBeAttached();
  await expect(page.locator('.industry-line [data-series="eu"]')).toHaveCount(0);
  await expect(page.locator('[data-action="compare"]')).toHaveCount(0);
  await page.locator('#industry-options summary').click();
  await expect(page.locator('#industry-source-badge')).toHaveText('Eurostat');
  await page.keyboard.press('Escape');
  await expect(page.locator('.industry-options-panel')).toBeHidden();
  await page.locator('#industry-period').evaluate(el => { el.value = '2010-01'; el.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect(page.locator('#industry-subtitle')).toContainText('January 2010');
  await expect(page).toHaveURL(/period=2010-01/);
});

test('the method explains the figure on screen in both languages', async ({ page }) => {
  await page.goto(`${route}?lang=en`);
  await page.locator('#industry-facts a').click();
  await expect(page.locator('#method')).toBeInViewport();
  await expect(page.locator('#industry-count')).toContainText('They are not sales or profit. Industry here means mining, manufacturing');
  await expect(page.locator('#industry-compare')).toContainText('September 2026 against September 2025.');
  await expect(page.locator('#industry-compare')).toContainText('base year 2021 = 100');
  await expect(page.locator('#industry-compare')).toContainText('Do not compare index levels between countries');
  await expect(page.locator('#industry-missing')).toContainText('the gap does not affect the other periods');
  await expect(page.locator('#industry-fresh')).toContainText('Downloaded on 7 September 2026 and 1 December 2026.');
  await expect(page.locator('.industry-release a').first()).toHaveText('Published coverage (JSON) ↗');
  await page.goto(`${route}?lang=cs`);
  await expect(page.locator('#industry-facts')).toContainText('Objem výroby bez vlivu cen · očištěno o počet pracovních dnů, ne o sezónu · chybí červenec 2026');
  await expect(page.locator('#industry-missing')).toContainText('Červenec 2026 v našich datech chybí');
  await page.goto(`${route}?lang=en&country=GBR`);
  await expect(page.locator('#industry-missing')).toContainText('we only have periods from January 2026');
});

test('a series that ended years ago says so and leads to the newer one', async ({ page }) => {
  await page.goto(`${route}?lang=en&country=GBR&channel=eurostat`);
  await expect(page.locator('#industry-status')).toContainText('The series ends in October 2020');
  await page.getByRole('button', { name: 'Show national data to June 2026 →' }).click();
  await expect(page.locator('h1')).toContainText('in June 2026');
  await page.goto(`${route}?lang=en&country=GBR`);
  await expect(page.locator('h1')).toContainText('in June 2026');
});

test('an explicit national selection offers a route to full history', async ({ page }) => {
  await page.goto(`${route}?lang=cs&country=CZE&channel=national`);
  await expect(page.locator('h1')).toContainText('v červenci 2026');
  await page.locator('#industry-options summary').click();
  await expect(page.locator('#industry-source-badge')).toContainText('Český statistický úřad');
  await page.getByRole('button', { name: 'Zobrazit celou historii Eurostatu od roku 2010 →' }).click();
  await expect(page.locator('h1')).toContainText('v září 2026');
});

test('report catalogue links directly to industry history', async ({ page }) => {
  await page.goto('/deep-dives/?lang=cs');
  const card = page.locator('.deep-card-grid #industry');
  await expect(card).toContainText('2010–2026');
  await card.click();
  await expect(page.locator('h1')).toContainText('Český průmysl vyrobil');
});
