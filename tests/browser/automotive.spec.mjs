import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {rankOrigins} from '../../lib/automotive.mjs';
const fixture=await readFile(new URL('../fixtures/automotive/monthly.json',import.meta.url),'utf8');
const data=JSON.parse(fixture);
const names={USA:'United States',DEU:'Germany',CHN:'China',JPN:'Japan'};
const noOverflow=page=>page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1);
/** The visible text of the styled menu that mirrors a native select. */
const menuLabel=(page,id)=>page.locator(`label:has(#${id}) button`).first();
test.beforeEach(async({page})=>{
  await page.route('**/data/trade/automotive-monthly.v1.json*',route=>route.fulfill({contentType:'application/json',body:fixture}));
});
test('the first screen names the leading countries and ranks them in one chart',async({page})=>{
  await page.goto('/deep-dives/automotive/?lang=en');
  await expect(page).toHaveTitle('Car and truck trade — Public Spending Data');
  await expect(page.locator('#auto-status')).toContainText('2 importing markets');
  // The headline is a finding, so it has to follow the data rather than a fixed sentence.
  const ranked=rankOrigins(data,{period:data.periods.at(-1),scope:'all'});
  const headline=page.locator('#auto-headline');
  for(const {origin} of ranked.top.slice(0,3))await expect(headline).toContainText(names[origin]);
  await expect(headline).toContainText('car imports in 2 markets');
  await expect(headline).not.toContainText('not stated');
  const ranking=page.locator('#automotive-imports-by-origin');
  await expect(ranking.locator('.psd-shared-plot')).toHaveAttribute('data-chart-component','bar');
  await expect(ranking.locator('.psd-plot-bar-value')).toHaveCount(ranked.top.length+Number(ranked.other.value>0)+Number(ranked.unallocated.value>0));
  await expect(ranking.locator('svg')).toContainText('Not stated');
  await expect(page.locator('.auto-coverage')).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
});
test('product tabs and the buying market drive every section',async({page})=>{
  await page.goto('/deep-dives/automotive/?lang=en');
  await expect(page.getByRole('group',{name:'Product group'})).toBeVisible();
  await expect(page.locator('#auto-charts .auto-chart-card')).toHaveCount(1);
  await expect(page.locator('#auto-charts .psd-plot-line')).toHaveCount(4);
  await page.getByRole('button',{name:'Heavy trucks'}).click();
  await expect(page).toHaveURL(/segment=trucks/);
  await expect(page.getByRole('button',{name:'Heavy trucks'})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#auto-headline')).toContainText('heavy truck imports');
  await expect(page.locator('#auto-trend-title')).toContainText('China’s share of heavy truck imports');
  await expect(page.locator('#auto-flow-context')).toContainText('Heavy trucks');
  await page.locator('#auto-market').selectOption('CZE');
  await expect(page.locator('#auto-status')).toContainText('1 importing market');
  await expect(page.locator('#auto-headline')).toContainText('Czechia');
  await expect(page.locator('#auto-flow-context')).toContainText('Czechia');
  const trend=page.locator('#auto-charts .auto-chart-card');
  await trend.locator('[data-action="table"]').click();
  await expect(trend.locator('table')).toContainText('China');
  await expect(trend.locator('table')).toContainText('202510');
  expect(await noOverflow(page)).toBe(true);
});
test('market rows name the largest supplier, disclose unstated origin and select the market',async({page})=>{
  await page.goto('/deep-dives/automotive/?lang=en');
  const rows=page.locator('#auto-suppliers tbody tr');
  await expect(rows).toHaveCount(2);
  for(const market of data.panel){
    const ranked=rankOrigins(data,{period:data.periods.at(-1),market,scope:'all'});
    const row=rows.filter({has:page.locator(`[data-market="${market}"]`)});
    await expect(row.locator('.auto-supplier')).toContainText(names[ranked.top[0].origin]);
    await expect(row.locator('small')).toHaveCount(ranked.unallocated.share>=10?1:0);
  }
  await page.locator('#auto-suppliers [data-market="CZE"]').click();
  await expect(page.locator('#auto-market')).toHaveValue('CZE');
  await expect(page.locator('#auto-headline')).toBeInViewport();
});
test('a shared link shows its own choices in every menu and opens the folded options',async({page})=>{
  await page.goto('/deep-dives/automotive/?lang=en&metric=value&geography=regions&scope=all&flowPeriod=202601');
  await expect(page.locator('#auto-more')).toHaveAttribute('open','');
  await expect(menuLabel(page,'auto-metric')).toContainText('Trade value (USD)');
  await expect(menuLabel(page,'auto-geography')).toContainText('Four regions');
  await expect(page.locator('#auto-scope')).toBeChecked();
  await expect(page.locator('#auto-scope-note')).toContainText('EU therefore looks larger');
  await expect(menuLabel(page,'auto-flowPeriod')).toContainText('Jan 2026');
  await expect(page.locator('#auto-charts .psd-plot-line')).toHaveCount(4);
  // The US and the rest of the world share a grey family, so their dashes must be drawn.
  const dashes=await page.locator('#auto-charts .psd-plot-line').evaluateAll(lines=>lines.map(line=>line.getAttribute('stroke-dasharray')||''));
  expect(new Set(dashes.filter(Boolean)).size).toBe(2);
});
test('a link to a lower section lands on it after the data arrives',async({page})=>{
  await page.goto('/deep-dives/automotive/?lang=en#flows');
  await expect(page.locator('#auto-status')).toContainText('2 importing markets');
  await expect(page.locator('#flows h2')).toBeInViewport();
});
test('indexed range and Czech language survive a copied URL',async({page})=>{
  await page.goto('/deep-dives/automotive/?lang=cs&market=USA&metric=index&start=202602&end=202607');
  await expect(page.locator('#auto-start')).toHaveValue('202602');
  await expect(page.locator('#auto-trend-title')).toContainText('Vývoj dovozu aut podle původu');
  await page.locator('#auto-end').selectOption('202510');
  await expect(page.locator('#auto-start')).toHaveValue('202510');
  await page.reload();
  await expect(page.locator('#auto-metric')).toHaveValue('index');
  await expect(page.locator('#auto-start')).toHaveValue('202510');
});
test('the Czech page names countries in Czech in the menu, chart, rows and routes',async({page})=>{
  await page.goto('/deep-dives/automotive/?lang=cs');
  await expect(page).toHaveTitle('Obchod s auty a nákladními vozy — Public Spending Data');
  await expect(page.locator('#auto-headline')).toContainText('Německo');
  await expect(page.locator('#auto-market option[value="CZE"]')).toHaveText('Česko');
  await expect(page.locator('#automotive-imports-by-origin svg')).toContainText('Japonsko');
  await expect(page.locator('#auto-suppliers')).toContainText('Česko');
  await expect(page.locator('#automotive-trade-origin-destination svg')).toContainText('Česko');
  await expect(page.locator('#auto-market-list')).toContainText('Česko');
});
test('failed data request is visible and produces no invented charts or findings',async({page})=>{
  await page.route('**/data/trade/automotive-monthly.v1.json*',route=>route.fulfill({status:503,body:'Unavailable'}));
  await page.goto('/deep-dives/automotive/?lang=en');
  await expect(page.locator('#auto-status')).toContainText('could not be loaded');
  await expect(page.locator('#auto-headline')).toHaveText('Where imported cars come from');
  await expect(page.locator('#auto-charts .auto-chart-card')).toHaveCount(0);
  await expect(page.locator('.psd-shared-plot')).toHaveCount(0);
});

test('the release serves verified monthly data rather than an empty report',async({page})=>{
  await page.unroute('**/data/trade/automotive-monthly.v1.json*');
  const receipt=JSON.parse(await readFile(new URL('../../data/trade/automotive-release.v1.json',import.meta.url),'utf8'));
  await page.goto('/deep-dives/automotive/?lang=en');
  await expect(page.locator('#auto-status')).toContainText(`${receipt.market_count} importing markets`);
  await expect(page.locator('#auto-charts .psd-plot-line')).toHaveCount(4);
  expect(await page.locator('#auto-charts [data-point]').count()).toBeGreaterThan(5);
  expect(await page.locator('#automotive-imports-by-origin [data-point]').count()).toBeGreaterThan(5);
  await expect(page.locator('#auto-suppliers tbody tr')).toHaveCount(10);
  await page.locator('.auto-all-markets').click();
  await expect(page.locator('#auto-suppliers tbody tr')).toHaveCount(receipt.market_count);
});

test('whole-month hover compares the shown origins and keyboard selection moves the page to that month',async({page})=>{
  await page.goto('/deep-dives/automotive/?lang=en');
  const card=page.locator('#auto-charts .auto-chart-card');
  const month=card.locator('[data-point]').nth(2);
  await month.hover();
  await expect(card.locator('.psd-plot-tooltip')).toBeVisible();
  await expect(card.locator('.psd-plot-tooltip > span')).toHaveCount(4);
  await expect(card.locator('.psd-plot-tooltip')).toContainText('Dec 2025');
  await month.focus();await month.press('ArrowRight');
  await expect(card.locator('.psd-plot-tooltip')).toContainText('Jan 2026');
  await page.keyboard.press('Enter');
  await expect(page.locator('#auto-flowPeriod')).toHaveValue('202601');
  await expect(page).toHaveURL(/flowPeriod=202601/);
  await expect(page.locator('#automotive-imports-by-origin h2')).toContainText('Jan 2026');
  await expect(page.locator('#auto-suppliers-title')).toContainText('Jan 2026');
});
test('trade scope adds intra-EU values and routes while explaining the comparison limit',async({page})=>{
  await page.goto('/deep-dives/automotive/?lang=en&market=CZE&geography=countries&scope=external&origin=DEU&flowPeriod=202607');
  const eu=page.getByRole('checkbox',{name:'Count trade between EU countries'});
  await expect(eu).not.toBeChecked();
  await expect(page.locator('#auto-scope-note')).toContainText('hides suppliers from the EU');
  await expect(page.locator('#automotive-trade-origin-destination .auto-flow-route')).toHaveCount(0);
  await eu.check();
  await expect(page).toHaveURL(/scope=all/);
  await expect(page.locator('#auto-scope-note')).toBeHidden();
  await expect(page.locator('#automotive-trade-origin-destination .auto-flow-route')).toHaveCount(1);
  await expect(page.locator('#auto-flow-context')).toContainText('trade between EU countries counted');
  await page.reload();
  await expect(eu).toBeChecked();
});
test('every ranking states its coverage, unit and EU scope, and origin is told apart from brand',async({page})=>{
  await page.goto('/deep-dives/automotive/?lang=en');
  for(const id of ['#automotive-imports-by-origin','#auto-charts','#auto-suppliers']){
    const basis=page.locator(`${id} .auto-basis`);
    for(const text of ['2 importing markets, not the whole world','not number of vehicles','trade between EU countries counted'])await expect(basis).toContainText(text);
  }
  await expect(page.locator('#auto-flow-context')).toContainText('not the whole world');
  await expect(page.locator('#auto-origin-note')).toContainText('not where the brand is from');
  await page.locator('#auto-shortcuts [data-market="CZE"]').click();
  await expect(page.locator('#auto-market')).toHaveValue('CZE');
  await expect(page.locator('#automotive-imports-by-origin .auto-basis')).toContainText('Czechia: imports only');
  await page.locator('#auto-shortcuts [data-market="ALL"]').click();
  await expect(page.locator('#auto-market')).toHaveValue('ALL');
});
test('country routes, destination filters and copied flow URLs retain direction',async({page})=>{
  await page.goto('/deep-dives/automotive/?lang=en&geography=countries&origin=JPN&segment=parts&flowPeriod=202601');
  await expect(page.locator('#auto-flow-context')).toContainText('Auto parts');
  const flow=page.locator('#automotive-trade-origin-destination');
  await expect(flow.locator('.auto-flow-route')).toHaveCount(2);
  await flow.locator('[data-action="table"]').click();
  await expect(flow.locator('table')).toContainText('Japan');
  await expect(flow.locator('table')).toContainText('Czechia');
  await page.locator('#auto-market').selectOption('CZE');
  await expect(flow.locator('.auto-flow-route')).toHaveCount(1);
  await expect(page.locator('#auto-flow-context')).toContainText('Czechia');
  await page.reload();
  await expect(page.locator('#auto-origin')).toHaveValue('JPN');
  await expect(page.locator('#auto-market')).toHaveValue('CZE');
  expect(await noOverflow(page)).toBe(true);
});
