import {test,expect} from '@playwright/test';

for(const code of ['CZE','USA','FRA','RUS','UKR'])test(`funding: ${code} routes preserve evidence and fit the viewport`,async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`/deep-dives/funding/?lang=en&code=${code}`);
 await expect(page.locator('[data-ledger]')).toHaveCount(5);
 await expect(page.locator('#fund-country')).toHaveValue(code);
 await expect(page.locator('h1')).toHaveText('How money reaches services');
 await expect(page.locator('#fund-overview .fund-service')).toHaveCount(4);
 await expect(page.locator('#fund-overview .fund-square')).toHaveCount(4);
 await expect(page.locator('#fund-overview .fund-payers button')).toHaveCount({CZE:6,USA:11,FRA:4,RUS:0,UKR:6}[code]);
 await expect(page.locator('.ledger-evidence')).toHaveCount(5);
 await expect(page.locator('#fund-school-comparison')).toContainText('78.8%');
 await expect(page.locator('#fund-school-comparison')).toContainText('Grants between levels of government are counted once');
 await expect(page.locator('#fund-school-comparison').getByText('No figure in this source')).toHaveCount(2);
 await expect(page.locator('#schools .fund-heading')).not.toContainText(/health/i);
 await expect(page.locator('#fund-benchmarks .fund-chart')).toHaveCount(1);
 if(code==='RUS'){await expect(page.locator('#fund-school-ledger .ledger-eyebrow')).toContainText('Amounts not verified');await expect(page.locator('#fund-school-ledger .ledger-play')).toBeDisabled();}
 if(code==='UKR')await expect(page.locator('#fund-school-ledger .ledger-eyebrow')).toContainText('Budget plan');
 if(code==='USA')await expect(page.locator('.ledger-balance')).toContainText('$11.2bn');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 expect(errors).toEqual([]);
});
test('funding: URL units, Czech language, and table retain the same underlying observations',async({page})=>{
 await page.goto('/deep-dives/funding/?lang=cs&code=USA&unit=100');
 const school=page.locator('#fund-school-ledger');await expect(school.locator('[data-ledger]')).toHaveCount(1);
 await expect(school).toContainText('Tři zdroje');
 await school.getByRole('button',{name:'Tabulka',exact:true}).click();
 await expect(school.locator('table')).toContainText('Federální');
 await expect(school.locator('table')).toContainText('2024');
 await expect(school.locator('.ledger-svg')).toHaveAttribute('aria-labelledby',/us-school/);
});
test('funding: the overview explains a payer by keyboard and keeps VAT closed',async({page})=>{
 await page.goto('/deep-dives/funding/?lang=en&code=CZE');
 const education=page.locator('[data-overview="school"]'),payers=education.locator('.fund-payers button');
 await payers.first().focus();await expect(education.locator('.fund-base')).toContainText('80.89 / 100');
 await payers.first().press('ArrowDown');await expect(payers.nth(1)).toBeFocused();await expect(education.locator('.fund-base')).toContainText('19.11 / 100');
 await payers.nth(1).press('Escape');await expect(education.locator('.fund-base')).toContainText('100 = 368.1 bn CZK');
 const vat=page.locator('details',{has:page.locator('#fund-vat-chart')});await expect(vat).not.toHaveAttribute('open','');
 await vat.locator('summary').click();await expect(page.locator('#fund-vat-chart svg')).toBeVisible();
});
test('funding: a reader who gets the other language sees the page at once, not after the five-second fallback',async({page})=>{
 await page.goto('/deep-dives/funding/?lang=en&code=CZE');
 await expect(page.locator('h1')).toBeVisible({timeout:2500});await expect(page.locator('h1')).toHaveText('How money reaches services');
 await expect(page.locator('.lang-switch [data-lang="en"]').first()).toHaveClass(/active/);await expect(page.locator('.lang-switch [data-lang="cs"]').first()).not.toHaveClass(/active/);
});
test('original money-flow view links to the new report',async({page})=>{
 await page.goto('/money-flow.html?lang=en');
 await expect(page.locator('.funding-views a').last()).toHaveAttribute('href',/deep-dives\/funding\/\?lang=en/);
});
