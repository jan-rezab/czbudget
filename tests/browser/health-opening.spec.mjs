import { test, expect } from '@playwright/test';
// The shared data server supplies the published health files, as for the other country reports.
const route = '/deep-dives/health/';
const ready = page => expect(page.locator('#health-opening-chart svg')).toBeVisible();
const choose = (page, code) => page.locator('#deep-dive-country').evaluate((select, value) => { select.value = value; select.dispatchEvent(new Event('change', { bubbles: true })); }, code);

test('health opens with a finding, its chart and figures that follow the country', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${route}?code=CZE&lang=en`); await ready(page);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText(/^Health: .*Czechia/);
  await expect(page.locator('#health-opening-chart .is-selected')).toContainText('Czechia');
  await expect(page.locator('#health-opening-facts article')).toHaveCount(4);
  await choose(page, 'USA');
  await expect(page.locator('h1')).toContainText('the United States');
  await expect(page.locator('#health-opening-chart .is-selected')).toContainText('United States');
  await expect(page.locator('#deep-dive-country-profile')).toHaveAttribute('href', /united-states|USA/i);
  await expect(page.locator('#health-opening-figure .psd-chart-rail')).toHaveCount(1);
  await page.locator('#health-opening-figure [data-action="table"]').click();
  await expect(page.locator('#health-opening-figure .psd-chart-panel')).toContainText('Czechia');
  expect(errors).toEqual([]);
});
test('a country without spending data is named as missing from the health chart', async ({ page }) => {
  await page.goto(`${route}?code=UKR&lang=en`); await ready(page);
  await expect(page.locator('h1')).toContainText('life expectancy in Ukraine');
  await expect(page.locator('#health-opening-missing')).toContainText('Ukraine');
  await expect(page.locator('.health-opening')).not.toContainText(/NaN|undefined|null/);
});
test('health opening fits the mobile width and reads in Czech', async ({ page }) => {
  await page.goto(`${route}?code=CZE&lang=cs`); await ready(page);
  await expect(page.locator('h1')).toContainText(/^Zdraví: .*Česko/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});
test('health shows one spending figure per person from top to bottom', async ({ page }) => {
  await page.goto(`${route}?code=CZE&lang=en`); await ready(page);
  const spend = (await page.locator('#health-opening-facts strong').first().textContent()).trim();
  const lower = page.locator('.health-outcome-layout aside > div');
  await expect(lower.first().locator('b')).toHaveText(spend);
  await expect(lower.first().locator('small')).toContainText('OECD');
  await expect(lower.nth(2).locator('b')).toHaveText((await page.locator('#health-opening-facts strong').nth(1).textContent()).trim());
  await choose(page, 'UKR');
  await expect(lower.first().locator('small')).toContainText('World Bank');
  await expect(page.locator('.health-outcome-layout .health-lower-figure > p').first()).toContainText('not on the chart');
});

test('health explains why public spending can be larger than the total', async ({ page }) => {
  await page.goto(`${route}?code=CZE&lang=en`); await ready(page);
  const block = page.locator('.health-two-counts'), percent = async index => parseFloat(await block.locator('li strong').nth(index).textContent());
  await expect(block.locator('li')).toHaveCount(3);
  // The headline goes with the figures, whichever way they fall in a later data release.
  await expect(block.locator('h3')).toHaveText(await percent(0) > await percent(1) ? 'Why public spending looks higher than the total' : 'Two ways to count health spending');
  expect(await percent(2)).toBeLessThan(await percent(1));
  await expect(block.locator('a')).toHaveAttribute('href', /ec\.europa\.eu/);
  await choose(page, 'UKR');
  await expect(block).toHaveCount(0);
  await expect(page.locator('#country-function-health .function-kpis')).toContainText('not ranked');
});
test('health menu links lead to a visible section for every kind of country', async ({ page }) => {
  await page.goto(`${route}?code=CZE&lang=en`); await ready(page);
  const links = page.locator('.deep-topic-rail a[href^="#"]:not([hidden])');
  await expect(links).toHaveCount(7);
  await choose(page, 'ALB');
  await expect(links).toHaveCount(4);
  for (const hash of await links.evaluateAll(items => items.map(item => item.hash))) await expect(page.locator(hash)).toBeVisible();
  await choose(page, 'DEU');
  await expect(links).toHaveCount(7);
});
test('health bars start at zero and the sentence agrees with its figures', async ({ page }) => {
  await page.goto(`${route}?code=CZE&lang=en`); await ready(page);
  const rows = await page.locator('.health-performance-ranking [data-performance-country]').evaluateAll(items => items.map(item => ({ value: parseFloat(item.querySelector('strong').textContent), width: parseFloat(item.querySelector('i b').style.width) })));
  const top = Math.max(...rows.map(row => row.value));
  for (const row of rows) expect(Math.abs(row.width - row.value / top * 100)).toBeLessThan(1);
  const same = (await page.locator('.health-insight-metric small').first().textContent()).startsWith('same as the median');
  expect((await page.locator('#health-insights .health-insight-summary').textContent()).includes('the same share of GDP')).toBe(same);
});
test('names on the health charts neither overlap nor leave the chart', async ({ page }) => {
  await page.goto(`${route}?code=CZE&lang=cs`); await ready(page);
  await expect(page.locator('[data-health-chart] svg')).toHaveCount(2);
  for (const code of ['CZE', 'UKR', 'CAN', 'FRA', 'USA']) {
    await choose(page, code);
    // Ukraine has no OECD system profile, so only the chart of early deaths is drawn.
    await expect(page.locator('[data-health-chart] svg')).toHaveCount(code === 'UKR' ? 1 : 2);
    const clashes = await page.locator('[data-health-chart] svg').evaluateAll(charts => charts.flatMap(chart => {
      const frame = chart.getBoundingClientRect(), names = [...chart.querySelectorAll('text')].map(node => ({ text: node.textContent, box: node.getBoundingClientRect() })).filter(item => item.box.width);
      return names.flatMap((a, index) => [...(a.box.left < frame.left - 1 || a.box.right > frame.right + 1 ? [`${a.text} is cut off`] : []), ...names.slice(index + 1).filter(b => a.box.left < b.box.right - 1 && b.box.left < a.box.right - 1 && a.box.top < b.box.bottom - 2 && b.box.top < a.box.bottom - 2).map(b => `${a.text} / ${b.text}`)]);
    }));
    expect(clashes, code).toEqual([]);
  }
});
