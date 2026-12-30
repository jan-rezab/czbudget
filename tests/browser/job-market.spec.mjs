import {test, expect} from '@playwright/test';
import {drawn} from '../fixtures/block-squares.mjs';

const divisions='G45 G46 G47 H49 H50 H51 H52 H53 I55 I56 J58 J59 J60 J61 J62 J63 K64 K65 K66 L68 M69 M70 M71 M72 M73 M74 M75 N77 N78 N79 N80 N81 N82 O84 P85 Q86 Q87 Q88 R90 R91 R92 R93 S94 S95 S96'.split(' ');
const url='https://example.org/source-table';
const series={
  employment_shares:['USA','CZE'].flatMap(country_code=>['agriculture','industry','services'].map((sector,index)=>({country_code,sector,source_value:String([2,18,80][index]),source_url:url}))),
  service_divisions:['USA','CZE'].flatMap(country_code=>divisions.map(isic_division=>({country_code,isic_division,isic_section:isic_division[0],persons_thousands:10,source_url:url,obs_status:isic_division==='H51'?'U':''}))),
  ownership:['TOTAL','O','P','Q',...('G H I J K L M N R S'.split(' '))].flatMap(isic_section=>['public','total'].map(employer_sector=>({country_code:'USA',isic_section,employer_sector,source_value:employer_sector==='public'?'25':'100',source_url:url}))),
  labour_status:['USA','CZE'].flatMap(country_code=>[['employed','60'],['unemployed','4'],['labour_force','64'],['outside_labour_force','36'],['unemployment_rate','6.25']].map(([metric,source_value])=>({country_code,metric,source_value,source_url:url}))),
  national_public:[['public_sector_fte','100'],['total_economy_fte','400'],['general_government_fte','80'],['reported_public_sector_share','25.0']].map(([metric,source_value])=>({country_code:'CZE',metric,source_value,source_url:url})),
};
const payload={release_id:'synthetic',period:2024,series,releases:Object.fromEntries(Object.keys(series).map(key=>[key,'synthetic']))};

test('full service table and public ownership render from one pointed release',async({page})=>{
  await page.route('**/api/v1/job-market/2024',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(payload)}));
  await page.goto('/deep-dives/job-market/?lang=en&country=USA');
  await expect(page.locator('[data-division]')).toHaveCount(45);
  await expect(page.locator('#jm-ownership')).toContainText('25.0 %');
  await expect(page.locator('#jm-labour')).toContainText('6.3 %');
  await expect(page.locator('[data-division] .jm-flag')).toHaveCount(1);
  await expect(page.locator('[data-division="Q86"]')).toBeHidden();
  await page.locator('[data-section="Q"] summary').click();
  await expect(page.locator('[data-division="Q86"]')).toBeVisible();
  await page.locator('#jm-open-all').click();
  await expect(page.locator('details[data-section][open]')).toHaveCount(13);
  await page.locator('#jm-open-all').click();
  await expect(page.locator('details[data-section][open]')).toHaveCount(0);
  await page.locator('#jm-country').selectOption('CZE');
  await expect(page.locator('#jm-services-lead')).toContainText('In Czechia');
  await expect(page.locator('#jm-status-lead')).toContainText('aged 15 and over');
  await expect(page).toHaveURL(/country=CZE/);
});

test('shared language toggle translates job-market data and retains the country', async ({ page }) => {
  await page.route('**/api/v1/job-market/2024', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(payload)}));
  await page.goto('/deep-dives/job-market/?lang=en&country=CZE');
  await expect(page.locator('[data-division]')).toHaveCount(45);
  await page.locator('[data-lang="cs"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'cs');
  await expect(page).toHaveURL(/lang=cs/);
  await expect(page).toHaveURL(/country=CZE/);
  await expect(page.locator('h1')).toContainText('Kde lidé pracují');
  await expect(page.locator('#jm-country')).toHaveValue('CZE');
  await expect(page.locator('[data-division]')).toHaveCount(45);
  await expect(page.locator('main')).toContainText('25,0 %');
  await expect(page.locator('main')).not.toContainText(/\d\.\d\s%/);
  await page.locator('[data-lang="en"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toContainText('Where people work');
  await expect(page.locator('#jm-country')).toHaveValue('CZE');
});

test('first screen compares public employers across countries for each group', async ({ page }) => {
  const share={POL:{Q:'62.6',TOTAL:'24.6'},USA:{Q:'7.4',TOTAL:'13.5'}};
  const ownership=Object.entries(share).flatMap(([country_code,groups])=>['TOTAL','O','P','Q',...('G H I J K L M N R S'.split(' '))].flatMap(isic_section=>['public','total'].map(employer_sector=>({country_code,isic_section,employer_sector,source_value:employer_sector==='public'?groups[isic_section]||'50':'100',source_url:url}))));
  await page.route('**/api/v1/job-market/2024', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({...payload,series:{...series,ownership}})}));
  await page.goto('/deep-dives/job-market/?lang=en&country=USA');
  await expect(page.locator('[data-share="TOTAL"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('[data-country-share]')).toHaveCount(6);
  await expect(page.locator('[data-country-share="CZE"]')).toContainText('of full-time-equivalent jobs');
  expect(await drawn(page.locator('[data-country-share="CZE"]'),'national')).toBeCloseTo(25,1);
  expect(await drawn(page.locator('[data-country-share="POL"]'),'public')).toBeCloseTo(24.6,1);
  await page.locator('[data-share="Q"]').click();
  await expect(page.locator('#jm-share-title')).toHaveText('In Poland, 62.6 % of health and social care workers have a public employer. In the United States, 7.4 %.');
  expect(await drawn(page.locator('[data-country-share="POL"]'),'public')).toBeCloseTo(62.6,1);
  expect(await drawn(page.locator('[data-country-share="USA"]'),'public')).toBeCloseTo(7.4,1);
  await expect(page.locator('[data-country-share="CZE"]')).toContainText('not published');
  await expect(page.locator('#jm-share-note')).toContainText('Czechia');
  await page.locator('[data-country-share="CZE"]').click();
  await expect(page.locator('#jm-country')).toHaveValue('CZE');
  await expect(page.locator('[data-country-share="CZE"]')).toHaveAttribute('aria-pressed','true');
  await expect(page).toHaveURL(/country=CZE/);
  await page.locator('[data-lang="cs"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang','cs');
  await page.locator('[data-share="Q"]').click();
  await expect(page.locator('#jm-share-title')).toContainText('V Polsku má veřejného zaměstnavatele 62,6 % lidí ve zdravotnictví a sociální péči');
});

test('six-country table keeps national figures with another method apart', async ({ page }) => {
  const german=[['public_employers_total_persons','150'],['total_employed_persons','1,000'],['public_service_persons','120'],['majority_public_private_law_entities_persons','30']].map(([metric,source_value])=>({country_code:'DEU',metric,source_value,source_url:url}));
  const shares=series.employment_shares.concat(['agriculture','industry','services'].map((sector,index)=>({country_code:'DEU',sector,source_value:String([1,27,72][index]),source_url:url})));
  await page.route('**/api/v1/job-market/2024', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({...payload,series:{...series,employment_shares:shares,national_public:[...series.national_public,...german]}})}));
  await page.goto('/deep-dives/job-market/?lang=en&country=USA');
  const row=code=>page.locator(`[data-country-row="${code}"]`);
  await expect(row('USA')).toContainText('of employed people');
  await expect(row('USA').locator('.other-method')).toHaveCount(0);
  await expect(row('CZE').locator('.other-method')).toContainText('25.0 %');
  await expect(row('CZE').locator('.other-method')).toContainText('of full-time-equivalent jobs');
  await expect(row('DEU').locator('.other-method')).toContainText('15.0 %');
  await expect(row('DEU').locator('.other-method')).toContainText('indicative');
  await page.locator('[data-country-share="DEU"]').click();
  await expect(page.locator('#jm-hundred-title')).toHaveText('Germany: about 15.0 of every 100 workers have a public employer');
  await page.locator('[data-country-share="CZE"]').click();
  await expect(page.locator('#jm-hundred')).toContainText('80 and public corporations for 20');
  const download=page.waitForEvent('download');
  await page.locator('#jm-download').click();
  expect((await download).suggestedFilename()).toBe('psd-job-market-2024.csv');
});

test('squares show the drawn colour in every filled square and the ground in every gap', async ({ page }) => {
  await page.route('**/api/v1/job-market/2024', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(payload)}));
  await page.goto('/deep-dives/job-market/?lang=en&country=USA');
  const figure=page.locator('[data-country-share="USA"] .block-squares, body>.block-squares');
  await expect(figure).toBeVisible();
  // Drawn at three pixels per unit, above everything else, so that no sample falls on a blended edge.
  await figure.evaluate(node => {node.style.width=node.style.minWidth='354px';node.style.position='fixed';node.style.inset='auto auto 0 0';node.style.zIndex='2147483647';document.body.append(node);const ground=document.body.appendChild(document.createElement('div'));ground.style.cssText='position:fixed;inset:0;z-index:2147483646;background:#000';document.body.style.setProperty('--square-empty','#33362f');});
  const image=(await figure.screenshot()).toString('base64');
  // 25 % public: rows 0 and 1 and half of row 2, counted from the bottom.
  const colours=await figure.evaluate(async (node,png) => {
    const picture=await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob()), canvas=document.createElement('canvas');
    canvas.width=picture.width;canvas.height=picture.height;
    const context=canvas.getContext('2d');context.drawImage(picture,0,0);
    const at=(x,y) => [...context.getImageData(Math.round(x/118*picture.width),Math.round((118-y)/118*picture.height),1,1).data.slice(0,3)].join();
    const seen=new Set, gaps=new Set, empty=new Set;
    for(let index=0;index<100;index++){const x=index%10*12,y=Math.floor(index/10)*12;for(const offset of [2,8])(index<25?seen:empty).add(at(x+5,y+offset));if(y<108)gaps.add(at(x+5,y+11));}
    return {seen:[...seen],empty:[...empty],gaps:[...gaps]};
  },image);
  expect(colours).toEqual({seen:['168,182,63'],empty:['51,54,47'],gaps:['0,0,0']});
});

test('no line of the hatched pattern crosses the empty squares at any size', async ({ page }) => {
  await page.route('**/api/v1/job-market/2024', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(payload)}));
  await page.goto('/deep-dives/job-market/?lang=en&country=USA');
  await page.waitForFunction(() => window.PSDSquares);
  // The pattern is pure red here and shows through wherever two rows of squares fail to meet.
  await page.evaluate(() => {document.body.innerHTML='<div id="probe"></div>';document.body.style.cssText='margin:0;background:#000;--square-ground:linear-gradient(#f00,#f00);--square-national:transparent;--square-empty:#00f';});
  const lines=[];
  for(const [width,top] of [[63.7,.53125],[71.1,.53125],[86,.3125],[100.7,0],[115.33,.03125],[151,.53125],[156,.3125],[208.7,.53125]]){
    await page.evaluate(([w,t]) => {const probe=document.querySelector('#probe');probe.style.cssText=`position:fixed;z-index:2147483647;left:10px;top:${10+t}px;width:${w}px`;probe.innerHTML=window.PSDSquares.draw([[24.2,'national']],{hatched:true});},[width,top]);
    const image=(await page.screenshot({clip:{x:0,y:0,width:240,height:Math.floor(10+top+width*.69)}})).toString('base64');
    const red=await page.evaluate(async png => {
      const picture=await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob()), canvas=document.createElement('canvas');
      canvas.width=picture.width;canvas.height=picture.height;
      const context=canvas.getContext('2d');context.drawImage(picture,0,0);
      return context.getImageData(0,0,canvas.width,canvas.height).data.filter((value,index) => index%4===0 && value>30).length;
    },image);
    if(red)lines.push(width);
  }
  expect(lines).toEqual([]);
});
