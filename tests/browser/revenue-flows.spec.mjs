import {test,expect} from '@playwright/test';import {fixture} from '../fixtures/revenue/fixture.mjs';
test.beforeEach(async({page})=>{await page.route('**/api/v1/revenue/current',route=>route.fulfill({json:fixture}));});
const pick=(page,code)=>page.locator('.deep-sticky-filter select').selectOption(code,{force:true});
const openMethod=page=>page.locator('#revenue-method > summary').click();
const noOverflow=page=>page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth);
test('VAT, country selection, missing routes, keyboard and motion retain source boundaries',async({page})=>{
 await page.goto('/deep-dives/revenue/?code=CZE&lang=en');await expect(page.locator('.revenue-square i')).toHaveCount(100);
 // The map waits for its panel: a closed panel has no width to draw into.
 await expect(page.locator('#hundred-flow svg')).toHaveCount(0);await openMethod(page);
 await expect(page.locator('#hundred-flow')).toHaveAttribute('data-chart-component','funding-flow');
 await page.locator('[data-flow-key="vat"]').click();await expect(page.locator('[data-flow-node="recipient-municipal"]')).toContainText('146.56');
 await page.locator('[data-flow-key="vat"]').focus();await page.keyboard.press('ArrowDown');await expect(page.locator('[data-flow-key="national"]')).toBeFocused();await page.keyboard.press('Escape');
 await pick(page,'DEU');await page.locator('[data-flow-key="vat"]').click();await expect(page.locator('[data-flow-node="recipient-local"]')).toContainText('2.8');
 await pick(page,'AUS');await page.locator('[data-flow-key="vat"]').click();await expect(page.locator('[data-flow-node="recipient-local"]')).toContainText('—');
 await expect(page.locator('#revenue-coverage')).toContainText('Partial coverage');await page.locator('#revenue-motion').click();await expect(page.locator('#hundred-flow')).toHaveAttribute('data-flow-motion','paused');
 await page.locator('#revenue-flow-values summary').click();await expect(page.locator('#revenue-flow-values table')).toContainText('2023');
 expect(await noOverflow(page)).toBe(false);
});
test('first recipients: the Czech VAT split stays Czech and others use OECD levels',async({page})=>{
 await page.goto('/deep-dives/revenue/?code=CZE&lang=en');const card=page.locator('#revenue-first-card');
 await expect(card.locator('h3')).toHaveText('Towns get a quarter of VAT as soon as it is collected');await expect(card).toContainText('25.8%');await expect(card).toContainText('before governments pass money on');
 await expect(page.locator('#revenue-payers-card tbody tr').filter({hasText:'VAT'})).toContainText('The state 64%, towns 26%, regions 10%');
 await pick(page,'AUS');await expect(card.locator('h3')).toHaveText('Australia: central government receives 70% of taxes first, local government 10%');await expect(card).not.toContainText('VAT');
 await pick(page,'DEU');await expect(card).toContainText('VAT in Germany, 2023');await expect(card).toContainText('49.7%');
});
test('excluded URL receives an explicit notice and only eligible options are offered',async({page})=>{
 await page.goto('/deep-dives/revenue/?code=USA&lang=en');await expect(page.locator('#revenue-notice')).toBeVisible();await expect(page.locator('#revenue-notice')).toContainText('insufficient');await expect(page.locator('#deep-dive-country option[value="USA"]')).toHaveCount(0);
 await pick(page,'DEU');await expect(page.locator('#revenue-notice')).toBeHidden();
});
test('reduced motion pauses money particles',async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/deep-dives/revenue/?lang=en');await openMethod(page);await expect(page.locator('#hundred-flow')).toHaveAttribute('data-flow-motion','paused');});
test('phone layout: the section bar sits below the header and nothing scrolls sideways',async({page})=>{
 await page.setViewportSize({width:375,height:812});await page.goto('/deep-dives/revenue/?code=CZE&lang=cs');await expect(page.locator('.revenue-square i')).toHaveCount(100);
 await page.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';scrollTo(0,900);});
 const header=await page.locator('.site-header').boundingBox(),rail=await page.locator('.deep-topic-rail').boundingBox();
 expect(rail.y).toBeGreaterThanOrEqual(Math.floor(header.y+header.height)-1);expect(await noOverflow(page)).toBe(false);
});
test('a link to the money map opens its panel below the sticky header',async({page})=>{
 await page.goto('/deep-dives/revenue/?code=CZE&lang=en#hundred-flow');await expect(page.locator('#revenue-method')).toHaveAttribute('open','');await expect(page.locator('[data-flow-key="vat"]')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>{const top=document.querySelector('#hundred-flow').getBoundingClientRect().top,rail=document.querySelector('.deep-topic-rail').getBoundingClientRect().bottom;return top>=rail-1&&top<innerHeight/2;})).toBe(true);
});
