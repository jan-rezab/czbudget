import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const report='/deep-dives/industry/diagnostics/?lang=en';
const ready=async page=>expect(page.locator('#explorer')).toHaveAttribute('aria-busy','false');
const lead=async page=>expect(page.locator('#limits')).toHaveAttribute('aria-busy','false');

test('first screen answers what limits factories and follows one country',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(report);await lead(page);
  await expect(page.locator('h1')).toHaveText('What holds factories back');
  await expect(page.locator('#limits-title')).toHaveText(/^Czech factories /);
  await expect(page.locator('#limits-latest [data-limit]')).toHaveCount(6);
  await expect(page.locator('#limits-latest .limit-track b')).toHaveCount(6);
  await expect(page.locator('#limits-history svg')).toBeVisible();
  await page.locator('#industry-country').selectOption('DE');await lead(page);await ready(page);
  await expect(page.locator('#limits-title')).toHaveText(/^German factories /);
  await expect(page.locator('#investment-chart .chart-title')).toContainText('Germany');
  await expect(page.locator('#series-chart .chart-legend')).toContainText('Germany');
  await expect(page.locator('#geo')).toHaveValue('DE');
  await page.locator('#compare-country').selectOption('');await lead(page);
  await expect(page.locator('#limits-latest .limit-track b')).toHaveCount(0);
  await page.reload();await lead(page);
  await expect(page.locator('#industry-country')).toHaveValue('DE');await expect(page.locator('#compare-country')).toHaveValue('');
  expect(errors).toEqual([]);
});

test('lead, survey notes and answers agree, and every answer opens over time',async({page})=>{
  await page.goto(report);await lead(page);await ready(page);
  const text=await page.locator('#limits-lead').textContent(),said=text.match(/, (\d+) out of every 100 in Czechia named weak demand, meaning too few orders, and (\d+) named a shortage of workers/);
  expect(said).not.toBeNull();
  const answer=async key=>parseFloat(await page.locator(`#limits-latest [data-limit="${key}"] strong`).first().textContent());
  expect(Math.round(await answer('demand'))).toBe(+said[1]);expect(Math.round(await answer('labour'))).toBe(+said[2]);
  await expect(page.locator('#survey')).not.toHaveAttribute('open');await page.locator('#survey > summary').click();
  for(const part of ['Joint Harmonised EU Programme','What main factors are currently limiting your production?','Czechia 920','more than one reason','weighting','seasonally adjusted','margin of error'])await expect(page.locator('#survey-notes')).toContainText(part);
  let total=0;for(const key of ['demand','labour','equipment','finance','other','none'])total+=await answer(key);
  const shown=parseFloat((await page.locator('#survey-notes').textContent()).match(/add up to ([\d.]+)%/)[1]);expect(Math.abs(shown-total)).toBeLessThan(.4);
  await page.locator('#limits-open').click();await ready(page);
  await expect(page.locator('#view-title')).toHaveText('Weak demand (too few orders)');
  await expect(page.locator('#series-chart h3')).toHaveText('Weak demand (too few orders)');
  await page.locator('[data-view="energy"]').click();await ready(page);await expect(page.locator('#series-chart .chart-caption')).toContainText(/^20\d\d = 100\./);
  await page.locator('#figure-sources').evaluate(el=>{el.open=true;});await expect(page.locator('#figure-sources tbody tr')).toHaveCount(7);
});

test('a country without the survey says so and keeps its other figures',async({page})=>{
  await page.goto(report+'&geo=NO');await lead(page);await ready(page);
  await expect(page.locator('#limits-title')).toHaveText('No factory survey for Norway');
  await expect(page.locator('#limits svg')).toHaveCount(0);await expect(page.locator('#limits-lead')).toBeEmpty();await expect(page.locator('#survey')).toBeHidden();
  await expect(page.locator('#series-chart .empty')).toContainText('Norway');
  await expect(page.locator('#investment-chart svg')).toBeVisible();
  await expect(page.locator('#investment-note')).toContainText('latest published year');
});

test('tiles carry figures and open their charts; production links to the monthly report',async({page})=>{
  await page.goto(report);await ready(page);await page.locator('#questions').scrollIntoViewIfNeeded();
  await expect(page.locator('#questions .tile-body strong')).toHaveCount(6);
  for(const text of await page.locator('#questions .tile-body strong').allTextContents())expect(text).toMatch(/\d/);
  await expect(page.locator('[data-view="production"]')).toHaveAttribute('href','/deep-dives/industry/?lang=en');
  await expect(page.locator('#datasets')).not.toHaveAttribute('open');
  for(const view of ['machines','energy','chains','products','capacity']){
    await page.locator(`[data-view="${view}"]`).click();await ready(page);
    await expect(page.locator('#series-chart svg')).toBeVisible();
    await expect(page.locator('#status')).toBeEmpty();
    expect(await page.locator('#series-chart circle').count()).toBeGreaterThan(0);
  }
  await page.locator('#series-chart svg').press('ArrowLeft');
  await expect(page.locator('#series-chart .chart-readout')).toContainText(/Q\d 20\d\d/);
  await expect(page.locator('#investment-facts')).toContainText('2025');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Czech page appears at once with its language marked',async({page})=>{
  await page.goto(report.replace('lang=en','lang=cs'));
  await expect(page.locator('html')).not.toHaveAttribute('data-language-pending',/./,{timeout:2000});
  await expect(page.locator('h1')).toHaveText('Co brzdí továrny');
  await expect(page.locator('psd-site-header [data-lang="cs"]')).toHaveClass(/active/);
  await lead(page);await ready(page);
  await expect(page.locator('#limits-title')).toHaveText(/^Česko: /);
  await expect(page.locator('#view-title')).toHaveText('Využití výrobní kapacity');
});

test('comparison, year filters, CSV and share links preserve identical series',async({page})=>{
  await page.goto(report);await ready(page);
  await page.locator('#compare-country').selectOption('DE');await ready(page);
  await page.locator('#datasets > summary').click();
  await page.locator('#from').fill('2020');await page.locator('#to').fill('2024');await page.locator('#apply-years').click();
  await expect(page.locator('#series-facts')).toContainText('20 numeric observations');
  await expect(page.locator('#series-chart .chart-legend')).toContainText('Germany');
  const downloadPromise=page.waitForEvent('download');await page.locator('#series-chart [data-action="csv"]').click();
  const download=await downloadPromise;const stream=await download.createReadStream();let csv='';for await(const chunk of stream)csv+=chunk;
  expect(csv).toContain('2020-Q1');expect(csv).toContain('geo=DE');expect(csv).not.toContain('2019-Q4');
  for(const chart of ['#series-chart','#limits-history']){
    const pngPromise=page.waitForEvent('download');await page.locator(`${chart} [data-action="png"]`).click();
    const png=await pngPromise;expect(png.suggestedFilename()).toMatch(/\.png$/);
    const pngStream=await png.createReadStream();const bytes=[];for await(const chunk of pngStream)bytes.push(chunk);expect(Buffer.concat(bytes).subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
  }
  await page.reload();await ready(page);await expect(page.locator('#datasets')).toHaveAttribute('open');await expect(page.locator('#from')).toHaveValue('2020');await expect(page.locator('#compare-country')).toHaveValue('DE');
  await expect(page.locator('#series-facts')).toContainText('20 numeric observations');
});

test('confidential product observations stay blank in the table',async({page})=>{
  await page.goto(report+'&compare=none&view=products&bucket=23&d_product=23121190&d_indicators=PRODQNT');await ready(page);
  await page.locator('#dim-product').selectOption('23121190');await ready(page);
  await page.locator('#series-chart [data-action="table"]').click();
  const row=page.locator('#series-chart tbody tr').filter({hasText:'2010'});
  await expect(row).toContainText(':C');
  await expect(row.locator('td').nth(2)).toBeEmpty();
});

test('changing topics while requests are pending never renders an obsolete selection',async({page})=>{
  await page.goto(report);await ready(page);
  await page.route('**/data/industrial-intelligence/DS-059358/*.gz*',async route=>{await new Promise(r=>setTimeout(r,350));await route.continue();});
  await page.locator('[data-view="products"]').click();await page.locator('[data-view="capacity"]').click();await ready(page);
  await expect(page.locator('#dataset')).toHaveValue('ei_bsin_q_r2');
  await expect(page.locator('#series-chart h3')).toHaveText('Factory capacity in use');
});

test('checksum failure has a retry path and never plots damaged data',async({page})=>{
  await page.route('**/ei_bsin_q_r2/*.gz*',route=>route.fulfill({status:200,body:'[]',contentType:'application/json'}));
  await page.goto(report);await expect(page.locator('#status')).toContainText('checksum mismatch');
  await expect(page.locator('#series-chart svg')).toHaveCount(0);await expect(page.locator('#retry')).toBeVisible();
  await lead(page);await expect(page.locator('#limits svg')).toHaveCount(0);await expect(page.locator('#limits-retry')).toBeVisible();
  await page.unroute('**/ei_bsin_q_r2/*.gz*');await page.locator('#limits-retry').click();await lead(page);await expect(page.locator('#limits-history svg')).toBeVisible();await page.locator('#retry').click();await ready(page);
  await expect(page.locator('#series-chart svg')).toBeVisible();
});

test('language switching keeps the selected product and dates',async({page})=>{await page.goto(report+'&view=products');await ready(page);const product=await page.locator('#dim-product').inputValue();await page.locator('[data-lang="cs"]').click();await ready(page);await expect(page.locator('html')).toHaveAttribute('lang','cs');await expect(page.locator('h1')).toHaveText('Co brzdí továrny');await expect(page.locator('#dim-product')).toHaveValue(product);});


test('English report discovery uses current shared translations',async({page})=>{
  await page.goto('/deep-dives/?lang=en');
  await expect(page.locator('#industrial-diagnostics h4')).toHaveText('What holds factories back');
  await expect(page.locator('#industrial-diagnostics p')).toContainText('Business earnings and investment');
  const digest=createHash('sha256').update(readFileSync(new URL('../../deep-dives.js',import.meta.url))).digest('hex');
  await expect(page.locator('script[src*="deep-dives.js"]')).toHaveAttribute('src',`../deep-dives.js?v=${digest}`);
  await page.locator('#industrial-diagnostics').click();await ready(page);
  await expect(page.locator('h1')).toHaveText('What holds factories back');
});
