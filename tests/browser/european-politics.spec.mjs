import {test,expect} from '@playwright/test';

test('all benchmark countries connect fiscal history and government programs',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/deep-dives/european-politics/?lang=en&code=CZE');
 await expect(page.locator('#report')).toBeVisible();
 await expect(page.locator('#pledge-list li')).toHaveCount(11);
 await expect(page.locator('#debt-ranking-list li')).toHaveCount(10);
 await expect(page.locator('#program-detail')).toContainText('Petr Fiala');
 await expect(page.locator('#program-detail .program-source')).toHaveAttribute('href',/vlada/);
 for(const code of ['DEU','DNK','FRA','GBR','POL','SWE','CHE','UKR','USA']){
  await page.selectOption('#politics-country',code);
  await expect(page.locator('#politics-government option')).not.toHaveCount(0);
  // Each country opens on a government with a linked program and its checked promise.
  await expect(page.locator('#program-detail .program-source')).toHaveCount(1);
  await expect(page.locator('#pledge-list [aria-current]').first()).toHaveAttribute('data-select-code',code);
  await expect(page.locator('#chart-container svg')).toHaveCount(1);
 }
 await page.selectOption('#politics-country','GBR');
 await expect(page.locator('#program-detail h3')).toHaveText('Boris Johnson');
 // Forty-nine days is too short to hit on the band, so the panel steps through.
 await page.locator('#program-detail [data-step="→"]').click();
 await expect(page.locator('#program-detail h3')).toHaveText('Liz Truss');
 await expect(page.locator('#program-detail')).toContainText('Cut taxes');
 await expect(page).toHaveURL(/government=gbr-2022-09-06/);
 await page.locator('[data-view="real"]').click();
 await page.reload();
 await expect(page.locator('#program-detail h3')).toHaveText('Liz Truss');
 await expect(page.locator('[data-view="real"]')).toHaveAttribute('aria-pressed','true');
 await page.locator('#chart-container [data-action="table"]').click();
 await expect(page.locator('#chart-container .psd-chart-table tbody tr')).toHaveCount(10);
 const csv=await page.evaluate(()=>window.PSDChart.get('european-politics-economy-history').csv());
 expect(csv).toContain('Liz Truss');expect(csv).toContain('2022');
 expect(errors).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('constitutional distinctions, missing documents, language and invalid states',async({page})=>{
 await page.goto('/deep-dives/european-politics/?lang=cs&code=invalid&government=bad&view=bad');
 await expect(page.locator('#politics-country')).toHaveValue('CZE');
 await expect(page.locator('[data-view="debt"]')).toHaveAttribute('aria-pressed','true');
 await page.selectOption('#politics-country','CHE');
 await expect(page.locator('#country-note')).toContainText('kolektivně');
 await page.selectOption('#politics-country','FRA');
 await expect(page.locator('#program-detail h3')).toHaveText('Édouard Philippe');
 await page.goto('/deep-dives/european-politics/?lang=cs&code=FRA&government=fra-2024-12-13');
 await expect(page.locator('#program-detail')).toContainText('François Bayrou');
 await expect(page.locator('#program-detail')).toContainText('lednu 2025');
 await expect(page.locator('#program-detail .program-source')).toHaveCount(0);
 await page.selectOption('#politics-country','UKR');
 await expect(page.locator('#program-detail h3')).toHaveText('Oleksiy Honcharuk');
 await page.locator('#program-detail [data-step="→"]').click();
 await expect(page.locator('#program-detail')).toContainText('parlament tento program neschválil');
 await page.goBack();
 await expect(page.locator('#program-detail h3')).toHaveText('Oleksiy Honcharuk');
 await page.goBack();
 await expect(page.locator('#politics-country')).toHaveValue('FRA');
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
 await expect(page.locator('#chart-container svg image')).not.toHaveCount(0);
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

test('debt ranking and government band select what they show',async({page})=>{
 await page.goto('/deep-dives/european-politics/?lang=en&code=CZE');
 await expect(page.locator('#ranking-title')).toHaveText('Public debt as a share of the economy rose in six of the ten countries, 2015–2024');
 const changes=await page.locator('.debt-change').allTextContents();
 expect(changes).toEqual(['+16.8','+16.2','+12.6','+10.3','+4.0','+3.8','−0.9','−9.0','−10.5','−14.0']);
 await page.locator('#debt-ranking-list a',{hasText:'Denmark'}).click();
 await expect(page.locator('#country-title')).toContainText('Denmark');
 await page.locator('.politics-chart [data-select-government="dnk-2016-11-28"]').click();
 await expect(page.locator('#program-detail h3')).toContainText('Lars Løkke Rasmussen');
});

test('yes or no promises show words instead of empty bars',async({page})=>{
 for(const [code,id] of [['DNK','dnk-education-cuts'],['SWE','swe-incineration-tax']]){
  await page.goto(`/deep-dives/european-politics/?lang=en&code=${code}`);
  const promise=page.locator(`[data-promise-id="${id}"]`);
  await expect(promise.locator('.promise-values')).toContainText('Abolished from');
  await expect(promise.locator('figure > svg')).toHaveCount(0);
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
 for(const code of ['CZE','DEU','DNK','FRA','GBR','POL','SWE','CHE','UKR','USA']){
  await page.selectOption('#politics-country',code);
  await expect(page.locator('#politics-government')).toBeVisible();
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
 for(const [lang,cause,shock] of [['en','does not show what any government caused','it rose in all ten countries'],['cs','neukazuje, co způsobila která vláda','vzrostl ve všech deseti zemích']]){
  await page.goto(`/deep-dives/european-politics/?lang=${lang}&code=CZE`);
  await expect(page.locator('#ranking-caution')).toContainText(cause);
  await expect(page.locator('#ranking-caution')).toContainText(shock);
  await expect(page.locator('#ranking-intro')).toContainText('43');
 }
 const csv=await page.evaluate(()=>window.PSDChart.get('european-politics-debt-change').csv());
 expect(csv).toContain('2020');
});
