import {test,expect} from '@playwright/test';
import {fixture} from '../fixtures/economic-flows.mjs';
const route='/deep-dives/economic-flows/';
test('economic atlas preserves accounting boundaries, exact evidence, language and year',async({page})=>{
  await page.setViewportSize({width:1280,height:900});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/api/v1/economy/czech-flows',r=>r.fulfill({json:fixture()}));
  await page.goto(route+'?lang=en');
  await expect(page.locator('#economic-atlas')).toHaveAttribute('data-ready','true');
  await expect(page.locator('#atlas-status')).toContainText('TEST FIXTURE');
  await expect(page.locator('#atlas-year')).toHaveValue('2024');
  await expect(page.locator('[data-chart-slug]')).toHaveCount(10);
  await expect(page.locator('#atlas-network-chart [data-circuit-kind="node"]')).toHaveCount(7);
  await page.locator('.atlas-fold').evaluateAll(folds=>folds.forEach(fold=>{fold.open=true;}));
  await page.locator('[data-layer="external"]').click();await expect(page).toHaveURL(/layer=external/);
  await page.locator('[data-journey="loan"]').click();
  await expect(page.locator('#atlas-network-inspector h3')).toContainText('Credit & working capital');
  await page.locator('#atlas-journey-next').click();await expect(page.locator('#atlas-journey-step')).toContainText('2 / 4');
  await page.locator('#atlas-turns').fill('8');await expect(page.locator('#atlas-sim-payments')).toContainText('800');await expect(page.locator('#atlas-sim-stock')).toContainText('100');
  await page.locator('#atlas-gross').evaluate(fold=>{fold.open=false;});await page.locator('#atlas-gross-link').click();await expect(page.locator('#atlas-border-flow')).toBeVisible();
  await expect(page.locator('#atlas-border-flow [data-flow-key]')).toHaveCount(9);
  await page.locator('#atlas-border-flow [data-flow-key="imports_travel"]').click();
  await expect(page.locator('#atlas-inspector')).toContainText('200000.000');
  await expect(page.locator('#atlas-current-account')).toContainText('International passenger fares');
  await page.locator('#atlas-border-flow [data-flow-key="imports_services_other"]').click();
  await expect(page.locator('#atlas-inspector')).toContainText('Calculated remainder');
  await expect(page.locator('#atlas-inspector')).toContainText('950000');
  await page.locator('#atlas-border-flow [data-flow-key="exports_goods"]').click();
  await expect(page.locator('#atlas-inspector')).toContainText('4000000.000');
  await expect(page.locator('#atlas-inspector a')).toHaveAttribute('href','https://example.org/synthetic-economic-test');
  const inspectionHeight=await page.locator('#atlas-border-flow .psd-funding-inspection').evaluate(el=>el.getBoundingClientRect().height);
  await page.locator('#atlas-border-figure [data-action="table"]').click();
  await expect(page.locator('#atlas-border-figure .psd-chart-panel')).toContainText('4000000.000');
  expect(await page.locator('#atlas-border-flow .psd-funding-inspection').evaluate(el=>el.getBoundingClientRect().height)).toBe(inspectionHeight);
  await expect(page.locator('#atlas-border-flow')).toHaveAttribute('data-flow-scale','proportional');
  const widths=await page.locator('#atlas-border-flow [data-band-value]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.bandWidth)/Number(n.dataset.bandValue)));
  expect(widths.every(w=>Math.abs(w-widths[0])<1e-9)).toBeTruthy();
  await page.locator('#atlas-balance-chart [data-point="2"]').click();await expect(page.locator('#atlas-balance-detail')).toContainText('calculated');
  await page.locator('#atlas-balance-select').selectOption('liabilities');await expect(page).toHaveURL(/balance=liabilities/);
  await page.locator('#atlas-balance-figure [data-action="table"]').click();await expect(page.locator('#atlas-balance-figure .psd-chart-panel')).toContainText('calculated residual');
  await page.locator('[data-transaction="D4"]').click();await expect(page).toHaveURL(/transaction=D4/);
  await page.locator('#atlas-year').selectOption('2023');await expect(page).toHaveURL(/year=2023/);
  await expect(page.locator('#atlas-balance-status')).toContainText('incomplete');
  await page.reload();await expect(page.locator('#atlas-year')).toHaveValue('2023');await expect(page.locator('[data-transaction="D4"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('psd-site-header [data-lang="cs"]').click();await expect(page.locator('h1')).toContainText('Peněžní toky Česka: obchodní');await expect(page).toHaveTitle(/Peněžní toky Česka/);await expect(page.locator('psd-site-header [data-lang="cs"]')).toHaveClass(/active/);
  await page.locator('.atlas-fold').evaluateAll(folds=>folds.forEach(fold=>{fold.open=true;}));
  await page.locator('#atlas-filter').selectOption('money');await expect(page.locator('#atlas-ledger')).toContainText('M3 · široké peníze');
  await expect(page.locator('.psd-chart-rail')).toHaveCount(10);
  const download=page.waitForEvent('download');await page.locator('#atlas-download').click();expect((await download).suggestedFilename()).toBe('czech-economic-atlas-2023.csv');
  await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  expect(errors).toEqual([]);
});
test('unavailable release retains a useful diagram with missing values, never fabricated totals',async({page})=>{
  await page.route('**/api/v1/economy/czech-flows',r=>r.fulfill({status:503,json:{}}));await page.goto(route+'?lang=en');
  await expect(page.locator('#economic-atlas')).toHaveAttribute('data-ready','true');await expect(page.locator('#atlas-status')).toContainText('No verified annual release');
  await expect(page.locator('#atlas-network-chart [data-circuit-kind="edge"]')).toHaveCount(22);
  await page.locator('.atlas-fold').evaluateAll(folds=>folds.forEach(fold=>{fold.open=true;}));
  await expect(page.locator('#atlas-history-empty')).toBeVisible();
  await expect(page.locator('#atlas-lead')).toBeEmpty();await expect(page.locator('#atlas-wage-title')).toHaveText('A household’s wage');await expect(page.locator('#atlas-kinds [data-metric-link]')).toHaveCount(0);
  await page.locator('#atlas-connection-picker').selectOption('inputs');
  await expect(page.locator('#atlas-network-inspector')).toContainText('Intermediate consumption');
  await expect(page.locator('#atlas-year')).toBeDisabled();await expect(page.locator('h1')).toHaveText('Czech money flows');await expect(page.locator('#atlas-result')).toBeHidden();await expect(page.locator('#atlas-download')).toBeDisabled();
  await page.locator('#atlas-foreign > summary').click();await page.locator('#atlas-motion').click();await expect(page.locator('#atlas-investment-flow')).toHaveAttribute('data-flow-motion','paused');
});

test('an older release keeps combined services until verified travel observations arrive',async({page})=>{
  const data=fixture();data.observations=data.observations.filter(r=>r.id!=='imports_travel');
  await page.route('**/api/v1/economy/czech-flows',r=>r.fulfill({json:data}));
  await page.setViewportSize({width:1280,height:900});await page.goto(route+'?lang=en');
  await expect(page.locator('#economic-atlas')).toHaveAttribute('data-ready','true');
  await expect(page.locator('#atlas-border-flow [data-flow-key="imports_services"]')).toBeVisible();
  await expect(page.locator('#atlas-border-flow [data-flow-key="imports_travel"]')).toHaveCount(0);
  await expect(page.locator('#atlas-current-account')).toContainText('travel breakdown is not available');
});

test('the Czech page shows its words before the release arrives, and still does when it fails',async({page})=>{
  let release;const held=new Promise(resolve=>{release=resolve;});
  await page.route('**/api/v1/economy/czech-flows',async r=>{await held;await r.fulfill({status:503,json:{}});});
  await page.goto(route+'?lang=cs');
  // The paint guard gives up after 5 s on its own; the page must not rely on that.
  await expect(page.locator('html')).not.toHaveAttribute('data-language-pending',/.*/,{timeout:3000});
  await expect(page.locator('h1')).toHaveText('Peněžní toky Česka');await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('psd-site-header [data-lang="cs"]')).toHaveClass(/active/);
  release();await expect(page.locator('#economic-atlas')).toHaveAttribute('data-ready','true');
  await expect(page.locator('#atlas-status')).toContainText('není dostupná');
});

test('the first screen states the year in its title, steps and columns, and a column changes the year',async({page})=>{
  const data=fixture();for(const row of data.observations)if(row.id==='current_account'&&row.year===2023)row.value=-45000;
  await page.route('**/api/v1/economy/czech-flows',r=>r.fulfill({json:data}));
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900});await page.goto(route+'?lang=en');
    await expect(page.locator('#atlas-steps [data-point]')).toHaveCount(6);
    await expect(page.locator('#atlas-steps-title')).toContainText('2024');await expect(page.locator('h1')).toContainText('after income and transfers');
    expect(await page.locator('#atlas-steps').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
    await page.locator('#atlas-balance-years [data-point="0"]').click();
    await expect(page.locator('#atlas-year')).toHaveValue('2023');await expect(page).toHaveURL(/year=2023/);
    await expect(page.locator('h1')).toContainText('a CZK\u00a045\u00a0bn deficit after income and transfers');
    await page.locator('#atlas-balance-years [data-point="0"]').press('ArrowRight');await page.locator('#atlas-balance-years [data-point="1"]').press('Enter');
    await expect(page.locator('#atlas-year')).toHaveValue('2024');
  }
});

test('a wage is followed from pay to saving, with every amount from the household accounts',async({page})=>{
  await page.route('**/api/v1/economy/czech-flows',r=>r.fulfill({json:fixture()}));
  await page.goto(route+'?lang=en');
  await expect(page.locator('#atlas-wage-chart [data-point]')).toHaveCount(7);await expect(page.locator('#atlas-wage-path li')).toHaveCount(7);
  await expect(page.locator('#atlas-wage-title')).toContainText('of every 100 after tax');
  await page.locator('#atlas-wage-figure [data-action="table"]').click();await expect(page.locator('#atlas-wage-figure .psd-chart-panel')).toContainText('https://example.org/synthetic-economic-test');
  await page.locator('#atlas-wage-method > summary').click();await expect(page.locator('#atlas-wage-note')).toContainText('compensation of employees (D.1)');
});

test('income, spending, lending, payments and money held stay apart and lead to their own detail',async({page})=>{
  await page.route('**/api/v1/economy/czech-flows',r=>r.fulfill({json:fixture()}));
  await page.goto(route+'?lang=en');
  await expect(page.locator('#atlas-kinds [data-kind]')).toHaveCount(5);
  await expect(page.locator('#atlas-kinds-title')).toContainText('Bank transfers were 21 times GDP in 2024');
  await expect(page.locator('[data-kind="spending"]')).toContainText('7,250');await expect(page.locator('[data-kind="spending"]')).toContainText('97% of GDP');
  for(const id of ['atlas-payments-detail','atlas-financing-detail','atlas-money-detail']){
    await page.locator(`#atlas-kinds a[href="#${id}"]`).click();await expect(page.locator('#'+id)).toBeInViewport();
  }
  await page.locator('[data-kind="payments"] [data-metric-link]').click();
  await expect(page.locator('#atlas-ledger [data-metric="credit_transfers"]')).toHaveAttribute('open','');await expect(page.locator('#atlas-ledger [data-metric="credit_transfers"]')).toBeInViewport();
  // A shared link into a closed fold opens it.
  await page.goto('about:blank');await page.goto(route+'?lang=en#atlas-payments-detail');await expect(page.locator('#atlas-payments-detail')).toBeInViewport();
});

test('the same kind of money has one colour on both sides, and phones read it as lists',async({page})=>{
  await page.route('**/api/v1/economy/czech-flows',r=>r.fulfill({json:fixture()}));
  await page.setViewportSize({width:1280,height:900});await page.goto(route+'?lang=en');
  const fill=id=>page.locator(`#atlas-border-flow [data-band-node$="-${id}"]`).evaluate(el=>getComputedStyle(el).fill);
  for(const [left,right] of [['exports_goods','imports_goods'],['exports_services','imports_services_other'],['exports_services','imports_travel'],['primary_received','primary_paid'],['secondary_received','secondary_paid']])expect(await fill(left)).toBe(await fill(right));
  expect(new Set(await Promise.all(['exports_goods','exports_services','primary_received','secondary_received'].map(fill))).size).toBe(4);
  await page.setViewportSize({width:390,height:844});
  await expect(page.locator('#atlas-border-flow')).toBeHidden();await expect(page.locator('#atlas-border-list [data-band]')).toHaveCount(9);
  await page.locator('.atlas-fold').evaluateAll(folds=>folds.forEach(fold=>{fold.open=true;}));
  for(const menu of await page.locator('main .custom-select-options').all())await expect(menu).toBeHidden();
  await page.locator('#atlas-border-list [data-band="primary_paid"]').click();await expect(page.locator('#atlas-inspector')).toContainText('900000');
  await page.locator('#atlas-domestic-list [data-side="recipient"][data-band="S14_S15"]').click();await expect(page.locator('#atlas-domestic-detail')).toContainText('Households');
});

test('the yearly balance can be read as a share of GDP and the choice is kept in the address',async({page})=>{
  await page.route('**/api/v1/economy/czech-flows',r=>r.fulfill({json:fixture()}));
  await page.goto(route+'?lang=en');await expect(page.locator('#atlas-lead')).toContainText('0.7% of gross domestic product (GDP)');
  await page.locator('[data-measure="gdp"]').click();await expect(page).toHaveURL(/measure=gdp/);
  await expect(page.locator('#atlas-balance-years-title')).toContainText('% of GDP');await expect(page.locator('#atlas-balance-years')).toContainText('0.7');
  await page.reload();await expect(page.locator('[data-measure="gdp"]')).toHaveAttribute('aria-pressed','true');
});
