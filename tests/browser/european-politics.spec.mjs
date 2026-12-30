import {test,expect} from '@playwright/test';

const report='/deep-dives/european-politics/';
test('a link to one government opens the report on the debt chart with that government',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 // The second Fiala coalition is part of the same time in office.
 for(const id of ['cze-2021-12-17','cze-2024-10-01']){
  await page.goto(`${report}?code=CZE&lang=en&government=${id}&view=debt`);
  await expect(page.locator('#country-title')).toContainText(/^Czechia: public debt went (up|down) from [\d.]+% to [\d.]+% of GDP, 2005–2025$/);
  await expect(page.locator('#country-title')).toBeInViewport();
  await expect(page.locator('.picked')).toContainText('Petr Fiala');
  await expect(page.locator('#government-list .is-open')).toHaveCount(1);
  await expect(page.locator('#government-list .is-open')).toContainText('Not kept');
  await expect(page.locator('#government-list .is-open')).toContainText('Consolidate public finances');
 }
 await expect(page.locator('#government-list > li')).toHaveCount(10);
 // The chart comes before the country grid, and both before the promises.
 const order=await page.evaluate(()=>['#country-detail','#benchmark','#promises','#promise-comparison','#method'].map(id=>document.querySelector(id).getBoundingClientRect().top));
 expect(order).toEqual([...order].sort((a,b)=>a-b));
 expect(errors).toEqual([]);
});

test('every country shows its governments and figures that match the published release',async({page,request})=>{
 test.setTimeout(60_000);
 const fiscal=await(await request.get('/data/countries/profiles/sovereign-benchmark-slim.v2.json')).json();
 const debt=(code,year)=>fiscal.series.find(s=>s.country_code===code).metrics.gross_debt_pct_gdp.values.find(v=>v.year===year).value;
 await page.goto(`${report}?lang=en&code=CZE`);
 await expect(page.locator('#debt-ranking-list li')).toHaveCount(16);
 for(const code of ['DEU','FRA','ITA','ESP','NLD','POL','BEL','IRL','SWE','AUT','USA','DNK','GBR','CHE','UKR','CZE']){
  await page.selectOption('#politics-country',code);
  await expect(page).toHaveURL(new RegExp(`code=${code}`));
  await expect(page.locator('#country-title')).toContainText(`${debt(code,2005).toFixed(1)}% to ${debt(code,2025).toFixed(1)}% of GDP`);
  await expect(page.locator('.politics-chart svg')).toHaveCount(1);
  const bands=await page.locator('.politics-chart [data-select-government]').count();
  await expect(page.locator('#government-list > li')).toHaveCount(bands);
  await expect(page.locator('#debt-ranking-list [aria-current]')).toHaveAttribute('data-select-code',code);
  // Consecutive governments share a reading, so their changes add up to the whole period.
  const sum=await page.evaluate(()=>{const chart=window.PSDChart.get('european-politics-governments');return chart.csv();});
  expect(sum.split('\n').length).toBeGreaterThan(bands);
 }
 const up=fiscal.series.filter(s=>['CZE','DEU','FRA','ITA','ESP','NLD','POL','BEL','IRL','SWE','AUT','USA','DNK','GBR','CHE','UKR'].includes(s.country_code)&&debt(s.country_code,2025)>debt(s.country_code,2005)).length;
 await expect(page.locator('#ranking-title')).toHaveText(`Debt went up in ${up} of these 16 countries between 2005 and 2025`);
});

test('governments open from the band and the list, and the address, history and data table follow',async({page})=>{
 await page.goto(`${report}?lang=en&code=GBR`);
 await expect(page.locator('#government-list .is-open')).toHaveCount(0);
 // Forty-nine days leave no year-end to measure.
 const truss=page.locator('[data-toggle-government="gbr-2022-09-06"]');
 await expect(truss).toContainText('too short to measure');
 await truss.click();
 await expect(page).toHaveURL(/government=gbr-2022-09-06/);
 await expect(truss).toBeFocused();
 await expect(page.locator('#government-list .is-open')).toContainText('Cut taxes');
 await page.locator('.politics-chart [data-select-government="gbr-2010-05-11"]').click();
 await expect(page.locator('.picked')).toContainText('David Cameron');
 await expect(page.locator('#government-list .is-open')).toContainText('Conservative · Liberal Democrats');
 await page.locator('.picked a').click();
 await expect(page.locator('[data-toggle-government="gbr-2010-05-11"]')).toBeInViewport();
 await page.goBack();
 await expect(page.locator('.picked')).toContainText('Liz Truss');
 await page.locator('[data-toggle-government="gbr-2022-09-06"]').click();
 await expect(page).not.toHaveURL(/government=/);
 await page.locator('[data-view="balance"]').click();
 await expect(page.locator('.politics-line')).toContainText('deficits');
 await page.reload();
 await expect(page.locator('[data-view="balance"]')).toHaveAttribute('aria-pressed','true');
 await page.locator('#chart-container [data-action="table"]').click();
 await expect(page.locator('#chart-container .psd-chart-table tbody tr')).toHaveCount(21);
 const csv=await page.evaluate(()=>window.PSDChart.get('european-politics-economy-history').csv());
 expect(csv).toContain('Liz Truss');expect(csv).toContain('2005');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('constitutional distinctions, countries without a checked promise, language and invalid states',async({page})=>{
 await page.goto(`${report}?lang=cs&code=invalid&government=bad&view=bad`);
 await expect(page.locator('#politics-country')).toHaveValue('CZE');
 await expect(page.locator('[data-view="debt"]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#promise-comparison')).toBeVisible();
 await page.selectOption('#politics-country','CHE');
 await expect(page.locator('#country-note')).toContainText('kolektivně');
 await expect(page.locator('#government-list')).toContainText('Spolková rada');
 await page.selectOption('#politics-country','ITA');
 await expect(page.locator('#promise-comparison')).toBeHidden();
 await expect(page.locator('#government-list')).toContainText('neověřen');
 await page.goto(`${report}?lang=cs&code=UKR&government=ukr-2020-03-04`);
 await expect(page.locator('#government-list .is-open')).toContainText('parlament tento program neschválil');
 await page.selectOption('#politics-country','FRA');
 await page.goBack();
 await expect(page.locator('#politics-country')).toHaveValue('UKR');
});

test('a failed figures request says so instead of drawing an empty chart',async({page})=>{
 await page.route('**/sovereign-benchmark-slim.v2.json',route=>route.fulfill({status:503,body:''}));
 await page.goto(`${report}?lang=en&code=CZE`);
 await expect(page.locator('#load-status')).toContainText('could not be loaded');
 await expect(page.locator('#report')).toBeHidden();
});


test('report discovery, language switching and actual downloads',async({page})=>{
 await page.goto('/deep-dives/?lang=en');
 await page.locator('#european-politics').click();
 await expect(page.locator('#report')).toBeVisible();
 await page.locator('psd-site-header [data-lang="cs"]').click();
 await expect(page.locator('h1')).toContainText('Sliby vlád a veřejný dluh');
 await expect(page).toHaveURL(/lang=cs/);
 await expect(page.locator('psd-site-header .reports-menu-all')).toHaveAttribute('href',/deep-dives\/\?lang=cs$/);
 const download=page.waitForEvent('download');
 await page.locator('#chart-container [data-action="csv"]').click();
 expect((await download).suggestedFilename()).toBe('european-politics-economy-history.csv');
 const png=page.waitForEvent('download');
 await page.locator('#chart-container [data-action="png"]').click();
 expect((await png).suggestedFilename()).toBe('european-politics-economy-history.png');
});

test('crawled party promises show evidence, matched comparisons and explicit exceptions',async({page})=>{
 await page.goto('/deep-dives/european-politics/?lang=en&code=CZE');
 await expect(page.locator('#promise-list')).toContainText('Cut employer social contributions');
 const promise=page.locator('[data-promise-id="cze-employer-contributions"]');
 await promise.locator('details summary').click();
 await expect(promise.locator('blockquote')).toContainText('2 procentní body');
 await expect(promise.locator('details a').first()).toHaveAttribute('href',/#page=9$/);
 await expect(promise.locator('.crawl-proof')).toContainText('SHA-256');
 for(const [country,phrase] of [['DEU','Not levied'],['DNK','target after 2024'],['FRA','Kept'],['GBR','Broken, then reversed'],['POL','PLN'],['SWE','Abolished from January 2023'],['CHE','party position'],['UKR','different definitions'],['USA','Higher than 21%']]){
  await page.selectOption('#politics-country',country);await expect(page.locator('#promise-list')).toContainText(phrase);
 }
 await page.selectOption('#politics-country','UKR');
 await expect(page.locator('#promise-list [data-action="png"]')).toHaveCount(0);
 await page.locator('#promise-list [data-action="table"]').click();
 await expect(page.locator('#promise-list .psd-chart-table')).toContainText('Security + defence + guarantees');
 await page.selectOption('#politics-country','FRA');
 const csv=await page.evaluate(()=>window.PSDChart.get('fra-corporation-tax').csv());
 expect(csv).toContain('2022-01-01');expect(csv).toContain('impots.gouv.fr');
 const downloadPromise=page.waitForEvent('download');await page.locator('#promise-list [data-action="png"]').click();
 const file=await downloadPromise;expect(file.suggestedFilename()).toBe('fra-corporation-tax.png');expect(await file.failure()).toBeNull();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('the promise list opens the report and leads to the chosen country',async({page})=>{
 await page.goto('/deep-dives/european-politics/?lang=en&code=CZE');
 await expect(page.locator('#pledge-title')).toHaveText('11 budget promises checked: 4 kept, 3 not kept, 1 broken then reversed, 3 not scored');
 await expect(page.locator('#pledge-blocks .pledge-mark')).toHaveCount(11);
 await expect(page.locator('#pledge-list li').first()).toContainText('Czechia');
 await expect(page.locator('#pledge-list li').first()).toContainText('Not kept');
 await page.locator('#pledge-list a',{hasText:'France'}).click();
 await expect(page.locator('#promise-title')).toHaveText('Promise checked in France');
 await expect(page.locator('#promise-title')).toBeInViewport();
 await expect(page).toHaveURL(/code=FRA&/);
 // The menu is drawn over the native select and must name the same country.
 await expect(page.locator('.politics-country .custom-select-value')).toContainText('France');
});

test('the country grid opens the chosen country at the top',async({page})=>{
 await page.goto(`${report}?lang=en&code=CZE`);
 const changes=(await page.locator('#debt-ranking-list .debt-change').allTextContents()).map(v=>Number(v.replace('−','-')));
 expect(changes).toEqual([...changes].sort((a,b)=>b-a));
 await page.locator('#debt-ranking-list a',{hasText:'Denmark'}).click();
 await expect(page.locator('#country-title')).toContainText('Denmark');
 await expect(page.locator('#country-title')).toBeInViewport();
 await page.locator('.politics-chart [data-select-government="dnk-2015-06-28"]').click();
 await expect(page.locator('.picked')).toContainText('Lars Løkke Rasmussen');
});

test('yes or no promises show words instead of empty bars',async({page})=>{
 for(const [code,id] of [['DNK','dnk-education-cuts'],['SWE','swe-incineration-tax']]){
  await page.goto(`/deep-dives/european-politics/?lang=en&code=${code}`);
  const promise=page.locator(`[data-promise-id="${id}"]`);
  await expect(promise.locator('.promise-values')).toContainText('Abolished from');
  await expect(promise.locator('.promise-plot')).toHaveCount(0);
 }
});

test('earlier links to a dollar view or a country card still land',async({page})=>{
 await page.goto('/deep-dives/european-politics/?lang=en&code=CZE&view=nominal');
 await expect(page.locator('[data-view="debt"]')).toHaveAttribute('aria-pressed','true');
 await page.goto('/?lang=en');
 await page.goto('/deep-dives/european-politics/?lang=en#european-politics-poland-history');
 await expect(page.locator('#country-title')).toContainText('Poland');
 await expect(page.locator('#country-title')).toBeInViewport();
});

test('phone layout fits the screen for every country',async({page})=>{
 await page.setViewportSize({width:375,height:812});
 await page.goto('/deep-dives/european-politics/?lang=en&code=CZE');
 await expect(page.locator('#report')).toBeVisible();
 for(const code of ['CZE','DEU','FRA','ITA','ESP','NLD','POL','BEL','IRL','SWE','AUT','USA','DNK','GBR','CHE','UKR']){
  await page.selectOption('#politics-country',code);
  await expect(page.locator('#government-list > li').first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(375);
 }
});

test('a reader learns who judged, by which rule and from which source',async({page})=>{
 await page.goto('/deep-dives/european-politics/?lang=en&code=CZE');
 await expect(page.locator('#european-politics-promises figcaption')).toContainText('editorial judgement of Public Spending Data');
 const promise=page.locator('[data-promise-id="cze-employer-contributions"]');
 await expect(promise.locator('.promise-status')).toHaveText('Not kept. Rate still 24.8% in January 2024.');
 await expect(promise.locator('.promise-terms a').first()).toHaveAttribute('href',/#page=9$/);
 await expect(promise.locator('.promise-terms')).toContainText('2024 contribution rates');
 await promise.locator('a[href="#judging"]').click();
 await expect(page.locator('#judging-rules')).toContainText('All of these governments were still in office at the end of 2024');
 await expect(page.locator('#judging-rules li')).toHaveCount(4);
});

test('debt is explained and never credited to a government',async({page})=>{
 for(const [lang,cause,median,shock] of [['en','do not show what any government caused','median of the other 15 countries','debt rose in all 16 countries'],['cs','neukazují, co způsobila která vláda','medián ostatních 15 zemí','dluh vzrostl ve všech 16 zemích']]){
  await page.goto(`${report}?lang=${lang}&code=CZE`);
  await expect(page.locator('#country-detail .politics-caution')).toContainText(cause);
  await expect(page.locator('#european-politics-governments figcaption')).toContainText(median);
  await expect(page.locator('#ranking-intro')).toContainText(shock);
 }
 // Austria's last year is an IMF estimate and is labelled wherever it is drawn.
 await page.goto(`${report}?lang=en&code=AUT`);
 await expect(page.locator('#chart-container figcaption')).toContainText('IMF estimate, not a final figure: 2025');
 await expect(page.locator('#ranking-source')).toContainText('Austria 2025');
 const csv=await page.evaluate(()=>window.PSDChart.get('european-politics-debt-change').csv());
 expect(csv).toContain('2020');
});

test('promise bars come from the shared renderer and the numbers stay without it',async({page})=>{
 await page.goto(`${report}?lang=en&code=CZE`);
 const figure=page.locator('[data-promise-id="cze-employer-contributions"] figure');
 await expect(figure.locator('.promise-plot svg')).toHaveCount(1);
 await expect(figure.locator('.promise-plot svg')).toContainText('24.8%');
 await page.route('**/assets/chart-releases/current.json',route=>route.fulfill({status:503,body:''}));
 await page.reload();
 await expect(figure.locator('.promise-mobile-summary')).toContainText('24.8%');
 await expect(figure.locator('.promise-mobile-summary')).toBeVisible();
});
