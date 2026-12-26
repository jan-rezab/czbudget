import { tradeExplorer } from '../fixtures/trade-explorer.mjs';
import { test, expect } from '@playwright/test';

const documentTop = locator => locator.evaluate(element => element.getBoundingClientRect().top + scrollY);
const range = page => page.evaluate(() => [Number(document.querySelector('#explorer-start').value), Number(document.querySelector('#explorer-end').value)]);
async function ready(page) {
  await page.goto('/chart-explorer.html');
  await expect(page.locator('.explorer-workspace')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('#explorer-plot svg')).toBeVisible();
}

test('explorer keeps trend, exact table, calculation and shared URL consistent', async ({ page }) => {
  await ready(page);
  await expect(page.locator('#focus-CZE .explorer-chip-value')).toHaveText('43.109273%');
  await page.locator('[data-action="png"]').click();
  await expect(page.locator('[data-action="png"]')).toHaveAttribute('data-export-status', 'complete');
  const point = page.locator('#explorer-plot [data-point]').first();
  await point.focus(); await page.keyboard.press('ArrowRight');
  await expect(page.locator('.psd-plot-tooltip')).toContainText('2006');
  await expect(page.locator('#focus-CZE .explorer-chip-value')).toHaveText('41.46789%');
  await page.keyboard.press('Escape');
  await expect(page.locator('.psd-plot-tooltip')).toBeHidden();
  await page.locator('#view-table').click();
  await expect(page.locator('.psd-chart-table')).toContainText('43.109273');
  await expect(page.locator('.psd-chart-table thead')).toContainText('Government spending · % of GDP');
  await page.locator('#mode-change').click();
  await expect(page.locator('.psd-chart-table')).toContainText('0.776752');
  await page.reload();
  await expect(page.locator('#view-table')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.psd-chart-table')).toContainText('0.776752');
  await page.locator('#view-bar').click();
  await expect(page.locator('#explorer-plot')).toHaveAttribute('data-chart-component', 'bar');
});

test('years the IMF has not closed are named under the chart', async ({ page }) => {
  await page.goto('/explore/government-finances/?countries=CZE,JPN,ZAF');
  await expect(page.locator('#explorer-open-years')).toHaveText('Japan 2025: estimate · South Africa 2025: IMF does not say whether this is final');
  await page.locator('#explorer-end').selectOption('2020');
  await expect(page.locator('#explorer-open-years')).toBeHidden();
});

test('country picker preserves a readable maximum and restores focus', async ({ page }) => {
  await ready(page);
  await page.locator('#explorer-compare').click();
  await expect(page.locator('input[value="FRA"]')).toBeDisabled();
  await page.locator('input[value="USA"]').uncheck();
  await page.locator('#country-search').fill('France');
  await page.locator('input[value="FRA"]').check();
  await page.getByRole('button', { name: 'Apply comparison' }).click();
  await expect(page.locator('.explorer-chips')).toContainText('France');
  await expect(page.locator('.explorer-chips')).not.toContainText('United States');
  await expect(page.locator('#explorer-compare')).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});

test('timeline moves existing geometry continuously and commits exact years only on release', async ({ page }) => {
  await ready(page);
  await page.locator('#range-5').click();
  expect(await range(page)).toEqual([2021, 2025]);
  // Grab the handle only after the preset's motion has settled; a redraw mid-drag
  // drops the pointer (about one run in twenty on mobile).
  await expect(page.locator('#explorer-plot')).toHaveAttribute('data-motion-progress', /^1(\.0+)?$/);
  const clip = await page.locator('#explorer-plot clipPath').getAttribute('id');
  const before = await page.locator('#explorer-plot [data-series=CZE]').getAttribute('d');
  const start = page.locator('.psd-range-handle[data-drag=start]');
  await start.scrollIntoViewIfNeeded();
  const box = await start.boundingBox();
  const track = await page.locator('.psd-range-track').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + 25);
  await page.mouse.down();
  await page.mouse.move(track.x + track.width * 10.2 / 20, box.y + 25, { steps: 12 });
  await expect(page.locator('#explorer-start')).toHaveValue('2015');
  await expect(page.locator('#explorer-plot clipPath')).toHaveAttribute('id', clip);
  expect(await page.locator('#explorer-plot [data-series=CZE]').getAttribute('d')).not.toEqual(before);
  const continuousStart = Number(await page.locator('#explorer-plot').getAttribute('data-preview-start'));
  expect(continuousStart).toBeGreaterThan(2015);
  expect(continuousStart).toBeLessThan(2015.5);
  // The exact table/accessor and hit targets are replaced only after release.
  await expect(page.locator('#explorer-plot [data-point]')).toHaveCount(5);
  // The handle remains connected and captured while the main plot updates.
  await expect(page.locator('#explorer-navigator')).toHaveAttribute('data-dragging', '');
  await page.mouse.up();
  await expect(page).toHaveURL(/start=2015/);
  await expect(page.locator('#explorer-plot [data-point]')).toHaveCount(11);
  await expect(page.locator('#explorer-navigator')).not.toHaveAttribute('data-dragging', '');
  await page.locator('#range-5').click();
  expect(await range(page)).toEqual([2021, 2025]);
});

test('plot brush zooms without triggering a point click; All and double-click restore ranges', async ({ page }) => {
  await ready(page);
  await page.locator('#explorer-plot').scrollIntoViewIfNeeded();
  const a = await page.locator('#explorer-plot [data-point="5"]').boundingBox();
  const b = await page.locator('#explorer-plot [data-point="12"]').boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 10 });
  await expect(page.locator('.psd-plot-brush')).toBeVisible();
  await page.mouse.up();
  expect(await range(page)).toEqual([2010, 2017]);
  await expect(page.locator('#explorer-year')).toHaveValue('2017');
  await page.locator('#range-all').click();
  expect(await range(page)).toEqual([2005, 2025]);
  await page.locator('#range-3').click();
  await page.locator('#explorer-plot [data-point="1"]').dblclick();
  expect(await range(page)).toEqual([2005, 2025]);
});

test('first inspection and dismissal keep timeline controls in place and clickable', async ({ page }) => {
  await ready(page);
  await page.locator('#range-5').click();
  const all = page.locator('#range-all');
  const navigator = page.locator('#explorer-navigator');
  const initialAllTop = await documentTop(all);
  const initialNavigatorTop = await documentTop(navigator);
  await page.locator('#explorer-plot [data-point="1"]').focus();
  await page.keyboard.press('ArrowRight');
  const readout = page.locator('#explorer-plot .psd-plot-tooltip');
  await expect(readout).toBeVisible();
  expect(await documentTop(all)).toBeCloseTo(initialAllTop, 1);
  expect(await documentTop(navigator)).toBeCloseTo(initialNavigatorTop, 1);
  await all.focus();
  await expect(readout).toBeHidden();
  expect(await documentTop(all)).toBeCloseTo(initialAllTop, 1);
  expect(await documentTop(navigator)).toBeCloseTo(initialNavigatorTop, 1);
  await all.click();
  expect(await range(page)).toEqual([2005, 2025]);
});

test('keyboard range movement keeps window width, table rows and reduced-motion behavior', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page);
  await page.locator('#range-5').click();
  await page.locator('[data-drag=window]').press('ArrowLeft');
  expect(await range(page)).toEqual([2020, 2024]);
  await page.locator('[data-drag=start]').press('ArrowRight');
  expect(await range(page)).toEqual([2021, 2024]);
  await page.locator('#view-table').click();
  await expect(page.locator('.psd-chart-table tbody tr')).toHaveCount(4);
  await expect(page.locator('.psd-chart-table tbody tr').first()).toContainText('2021');
});


test('line motion keeps complete context and animates axes and direct labels with the viewport', async ({ page, isMobile }) => {
  await ready(page);
  const oldAxis = await page.locator('[data-y-tick="40"] line').getAttribute('y1');
  // Compact screens use the full country names in the readout instead of end labels.
  if (isMobile) {
    await expect(page.locator('[data-end-series]')).toHaveCount(0);
    await expect(page.locator('.explorer-chip-name')).toHaveText(['Czechia', 'Germany', 'United Kingdom', 'United States']);
  }
  const oldLabel = isMobile ? null : await page.locator('[data-end-series=CZE] text').getAttribute('y');
  await page.locator('#range-5').click();
  await expect(page.locator('#explorer-plot')).toHaveAttribute('data-motion-progress', '1.000');
  expect(await page.locator('[data-y-tick="40"] line').getAttribute('y1')).not.toEqual(oldAxis);
  if (isMobile) await expect(page.locator('#focus-CZE .explorer-chip-value')).toHaveText('43.109273%');
  else expect(await page.locator('[data-end-series=CZE] text').getAttribute('y')).not.toEqual(oldLabel);
  // Earlier points remain in the clipped path so zooming out reveals continuous geometry.
  const path = await page.locator('[data-series=CZE]').getAttribute('d');
  expect(path.match(/[ML]/g)).toHaveLength(21);
  await page.locator('#range-all').click();
  await expect(page.locator('#explorer-plot')).toHaveAttribute('data-motion-progress', '1.000');
  await page.locator('#explorer-start').selectOption('2025');
  await expect(page.locator('#explorer-plot [data-point]')).toHaveCount(1);
  expect(await page.locator('[data-series=CZE]').getAttribute('d')).not.toMatch(/NaN|Infinity/);
});

 test('public explorer routes load the right source and preserve long-range state', async ({ page }) => {
  await page.route('**/api/v1/trade/explorer?*', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ data: tradeExplorer }) }));
  await page.goto('/explore/');
  await page.getByRole('link', { name: /International trade/ }).click();
  await expect(page.locator('#explorer-start')).toHaveValue('1997');
  await expect(page.locator('#explorer-title')).toContainText('Goods exports');
  await page.locator('#explorer-end').selectOption('2001');
  await page.locator('#view-table').click();
  await expect(page.locator('.psd-chart-table tbody tr')).toHaveCount(5);
  await page.reload();
  await expect(page.locator('#explorer-start')).toHaveValue('1997');
  await expect(page.locator('#explorer-end')).toHaveValue('2001');
  await page.goto('/explore/government-finances/');
  await expect(page.locator('#explorer-title')).toContainText('Government spending');
  await expect(page.locator('#explorer-start')).toHaveValue('2005');
});

test('trade comparison finds and loads countries outside the initial selection', async ({ page }) => {
  const requested = [];
  let failComparison = true;
  await page.route('**/api/v1/trade/countries', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ data: { countries: tradeExplorer.countries.map(c => ({ code: c.country_code, name: c.name_en, latest_annual_period: '2025' })) } }) }));
  await page.route('**/api/v1/trade/explorer?*', route => {
    const codes = new URL(route.request().url()).searchParams.get('countries').split(',');
    requested.push(codes);
    if (codes.length > 1 && failComparison) {
      failComparison = false;
      return route.fulfill({ status: 503, body: 'Unavailable' });
    }
    return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ data: { ...tradeExplorer, countries: tradeExplorer.countries.filter(c => codes.includes(c.country_code)), series: tradeExplorer.series.filter(c => codes.includes(c.country_code)) } }) });
  });
  await page.goto('/explore/trade/?countries=DEU#explorer-un-trade.countries=DEU');
  await expect(page.locator('.explorer-workspace')).toHaveAttribute('aria-busy', 'false');
  await page.locator('#explorer-compare').click();
  await page.locator('#country-search').fill('czech');
  await page.locator('.explorer-country-list input[value=CZE]').check();
  await page.locator('.explorer-dialog-apply').click();
  await expect(page.locator('dialog .explorer-status')).toContainText('Comparison could not load');
  await expect(page.locator('#focus-DEU')).toBeVisible();
  await page.locator('.explorer-dialog-apply').click();
  await expect(page.locator('dialog')).toHaveCount(0);
  await expect(page.locator('#focus-CZE')).toBeVisible();
  await expect(page.locator('#focus-DEU')).toBeVisible();
  expect(requested.at(-1)).toEqual(['DEU', 'CZE']);
  await expect(page).toHaveURL(/explorer-un-trade.countries=DEU%2CCZE/);
  await page.reload();
  await expect(page.locator('#focus-CZE')).toBeVisible();
  await expect(page.locator('#focus-DEU')).toBeVisible();
});
