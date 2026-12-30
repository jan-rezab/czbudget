import {test,expect} from '@playwright/test';

async function fixtures(page,{delay=0,longHistory=false}={}){
  const years=Array.from({length:10},(_,i)=>2015+i),series=(from,step)=>years.map((year,i)=>({year,value:from+i*step}));
  const health={schema_version:'fixture',generated_at:'2026-09-08',countries:Object.fromEntries(['CZE','USA'].map((code,i)=>[code,{spending:{per_capita_ppp:{value:5000+i*6000,year:2024,series:series(3000+i*6000,100)},out_of_pocket_pct:{value:15,year:2024,series:series(16,-.1)}},outcomes:{life_expectancy_years:{value:80-i*3,year:2024,series:series(78-i*3,.2)},under5_mortality_per_1000:{value:3+i*2,year:2024,series:series(4+i*2,-.1)},premature_ncd_mortality_pct:{series:series(12,-.1)},suicide_rate_per_100k:{series:series(10,-.1)}},workforce:{physicians_per_1000:{value:4,year:2022,series:series(3,.1)},nurses_per_1000:{value:9,year:2023,series:series(8,.1)}}}]))};
  const sovereign={dataset_id:'fixture-sovereign',generated_at:'2026-09-08',source:{url:'https://example.org/imf-ppppc'},countries:['CZE','USA'].map(country_code=>({country_code})),series:['CZE','USA'].map((country_code,i)=>({country_code,metrics:{gdp_per_capita_ppp:{values:series(30000+i*20000,1000).map(r=>({...r,status:'estimate'}))}}}))};
  const pressure={contract:'fixture-wpp',generated_at:'2026-09-08',sources:{un_wpp:{url:'https://example.org/wpp'}},countries:Object.fromEntries(['CZE','USA'].map((code,i)=>[code,{wpp:Array.from({length:74},(_,j)=>({year:1950+j,kind:'estimate',population_thousands:10000+i*200000,total_fertility_rate:3-j*.02}))}]))};
  const oecd={dataset_id:'fixture-oecd',generated_at:'2026-09-08',countries:Object.fromEntries(['CZE','USA'].map(code=>[code,{distribution:{market_gini:{value:.429,year:2023},disposable_gini:{value:.242,year:2023},poverty_rate:{value:5.517,year:2023}},wellbeing:{pisa_math:{value:488.6,year:2022},housing_cost_overburden:{value:6.414,year:2024}}}]))};
  const distribution=Object.fromEntries(['total','male','female'].map((sex,i)=>[sex,Object.fromEntries(['all','regular','early'].map(kind=>[kind,{count:100,mean:21094+i*1000,median_band:{lower:21000,upper:21499},bands:[{lower:1,upper:4999,count:10},{lower:5000,upper:9999,count:20},{lower:10000,upper:null,count:70}]}]))]));
  const pensions={extracted_at:'2026-09-08',sources:{cssz:{url:'https://example.org/cssz',table:'07.03'}},countries:{CZE:{national:{date:'2025-12-31',distribution}}}};
  const source={dataset:'Official national projection',url:'https://example.org/projection'};
  const demography={contract:'fixture-demography',generated_at:'2026-09-08',countries:Object.fromEntries(['CZE','USA'].map(code=>[code,{projection:'Middle variant',reference_date:'1 January',detail:`data/countries/${code.toLowerCase()}/demography.v1.json`,years:Array.from({length:21},(_,i)=>({year:2025+i,total:1000000+i*1000,old_age_dependency_per_100_working_age:30+i}))}]))};
  const detail={contract:'fixture-detail',generated_at:'2026-09-08',source,rows:Array.from({length:76},(_,i)=>[[2025+i,0,0,10000,11000,21000],[2025+i,1,1,10000,11000,21000],[2025+i,100,null,100+i,200+i,300+2*i]]).flat()};
  const systems={countries:Object.fromEntries(['CZE','USA'].map(code=>[code,{architecture_en:'Documented health insurance system.',architecture_cs:'Doložený systém zdravotního pojištění.',official_url:'https://example.org/health',official_title:'Official health system'}]))};
  const data={'/data/countries/profiles/sovereign-benchmark.v2.json':sovereign,'/data/countries/profiles/country-health-performance.v2.json':health,'/data/europe-demographic-pressure.v1.json':pressure,'/data/countries/profiles/oecd-key-metrics.v2.json':oecd,'/data/pensions-today.v1.json':pensions,'/data/countries/profiles/country-demography.v2.json':demography,'/data/countries/profiles/country-health.v2.json':systems,'/data/countries/cze/demography.v1.json':detail,'/data/countries/usa/demography.v1.json':detail};
  if(longHistory){
    for(const c of Object.values(health.countries))for(const g of Object.values(c))for(const m of Object.values(g))if(m?.series)m.series=[{year:1980,value:m.series[0].value},...m.series];
    for(const c of sovereign.series)c.metrics.gdp_per_capita_ppp.values.unshift({year:1980,value:10000,status:'actual'});
  }
  await page.route('**/data/contracts/rosling-history.v1.json',route=>longHistory?route.fulfill({json:{contract:'rosling-history.v1',sovereign,health,pressure}}):route.fulfill({status:404,body:'No release'}));
  for(const [path,payload] of Object.entries(data))await page.route(`**${path}`,async route=>{if(delay)await new Promise(r=>setTimeout(r,delay));await route.fulfill({json:payload});});
}
const ready=page=>expect(page.locator('#rosling-stage')).toHaveAttribute('aria-busy','false');

test('all seven educational views work with tables, source rails and attribution',async({page})=>{
  await fixtures(page);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/deep-dives/rosling/?lang=en');await ready(page);
  await expect(page.locator('#rosling-health-wealth [data-chart-component]')).toHaveAttribute('data-chart-component','scatter');
  await page.locator('#rosling-health-wealth [data-action=table]').click();await expect(page.locator('#rosling-health-wealth .psd-chart-table')).toContainText('estimate');
  await page.locator('[data-view=spending]').click();await ready(page);await page.locator('#rosling-outcome').selectOption('under5_mortality_per_1000');await expect(page.locator('#rosling-spending-outcomes')).toContainText('Under-five');
  await page.locator('[data-view=distribution]').click();await ready(page);await expect(page.locator('#rosling-payment-distribution')).toContainText('standalone');
  await page.locator('#rosling-sex').selectOption('male');await ready(page);await expect(page.locator('.rosling-stat-row')).toContainText('22,094');
  await page.locator('#rosling-distribution-mode').selectOption('inequality');await ready(page);await page.locator('#rosling-income-inequality [data-action=table]').click();await expect(page.locator('#rosling-income-inequality .psd-chart-table')).toContainText('2023');
  await page.locator('[data-view=population]').click();await ready(page);await expect(page.locator('#rosling-population-pyramid [data-chart-component]')).toHaveAttribute('data-chart-component','pyramid');
  await page.locator('#rosling-year').evaluate(el=>{el.value='2040';el.dispatchEvent(new Event('input',{bubbles:true}));});await expect(page.locator('#rosling-population-summary')).toContainText('2040');
  await page.locator('[data-view=progress]').click();await ready(page);await expect(page.locator('.rosling-grid [data-chart-slug]')).toHaveCount(4);
  await page.locator('[data-view=services]').click();await ready(page);await expect(page.locator('.rosling-service')).toHaveCount(3);await expect(page.getByRole('link',{name:'Visit real homes on Dollar Street ↗'})).toHaveAttribute('href','https://www.gapminder.org/dollar-street');
  await page.locator('[data-view=quiz]').click();await ready(page);await page.locator('[data-answer="0"]').click();await expect(page.locator('#rosling-quiz-reveal')).toBeVisible();await expect(page.locator('#rosling-quiz-evidence')).toBeVisible();
  await expect(page.locator('#rosling-credits')).toContainText('Ola Rosling');await expect(page.locator('#rosling-credits')).toContainText('Anna Rosling Rönnlund');expect(errors).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
});

test('bubble keyboard, Escape, population table and URL restore use the same values',async({page})=>{
  await fixtures(page);await page.goto('/deep-dives/rosling/?lang=en&view=journey&country=USA&year=2018');await ready(page);
  const hit=page.locator('#rosling-health-wealth [data-point]').first();await hit.focus();await page.keyboard.press('ArrowRight');await expect(page.locator('#rosling-health-wealth .psd-plot-tooltip')).toContainText('United States');await page.keyboard.press('Escape');await expect(page.locator('#rosling-health-wealth .psd-plot-tooltip')).toBeHidden();
  await page.locator('[data-view=population]').click();await ready(page);await page.locator('#rosling-population-pyramid [data-action=table]').click();await expect(page.locator('#rosling-population-pyramid .psd-chart-table')).toContainText('100+');await expect(page.locator('#rosling-population-pyramid .psd-chart-table')).toContainText('20000');
  await page.reload();await ready(page);await expect(page.locator('[data-view=population]')).toHaveAttribute('aria-current','page');await expect(page.locator('#rosling-country')).toHaveValue('USA');
});

test('slow old view cannot overwrite the latest selection and Czech copy remains available',async({page})=>{
  await fixtures(page,{delay:200});await page.goto('/deep-dives/rosling/?lang=cs');
  await page.locator('[data-view=population]').click();await page.locator('[data-view=services]').click();await ready(page);
  await expect(page.locator('#rosling-stage h2')).toHaveText('Česko: pacienti platí 15 % výdajů na zdraví přímo ze svého');await expect(page.locator('#rosling-credits')).toContainText('Pocta Hansi Roslingovi');await expect(page.locator('.rosling-service')).toHaveCount(3);
});

test('failed source load keeps selection and retry recovers',async({page})=>{
  await fixtures(page);let failed=true;
  await page.route('**/data/countries/profiles/country-health-performance.v2.json',route=>failed?route.fulfill({status:503,body:'Unavailable'}):route.fallback());
  await page.goto('/deep-dives/rosling/?lang=en&view=progress&country=USA');await expect(page.locator('.rosling-error')).toBeVisible();await expect(page.locator('#rosling-country')).toHaveValue('USA');failed=false;await page.locator('#rosling-retry').click();await ready(page);await expect(page.locator('.rosling-grid [data-chart-slug]')).toHaveCount(4);
});

test('guided stories, population blocks, time reveal and equal-mean lesson work',async({page})=>{
  await fixtures(page);await page.goto('/deep-dives/rosling/?lang=en');await ready(page);
  await expect(page.locator('.rosling-chapters button')).toHaveCount(3);
  await page.locator('[data-chapter="0"]').click();await expect(page.locator('#rosling-year-value')).toHaveText('2015');
  await expect(page.locator('.psd-plot-year')).toHaveText('2015');
  await page.locator('.rosling-present').click();await expect(page.locator('body')).toHaveClass(/rosling-presenting/);await expect(page).toHaveURL(/present=1/);
  await page.keyboard.press('Escape');await expect(page.locator('body')).not.toHaveClass(/rosling-presenting/);
  await page.locator('[data-view=population]').click();await ready(page);
  await expect(page.locator('#rosling-cohort-blocks .psd-plot-unit-block')).toHaveCount(6);
  for(let i=0;i<3;i++)await page.locator('#rosling-block-next').click();
  await expect(page.locator('#rosling-block-total')).toContainText('total 12');await expect(page.locator('#rosling-block-next')).toBeDisabled();
  await page.locator('[data-chapter="2"]').click();await expect(page.locator('#rosling-cohort-blocks .psd-plot-unit-block')).toHaveCount(12);
  await page.locator('#rosling-cohort-blocks [data-action=table]').click();await expect(page.locator('#rosling-cohort-blocks .psd-chart-table')).toContainText('4');
  await page.locator('[data-view=services]').click();await ready(page);
  await expect(page.locator('#rosling-time-result')).toBeHidden();await page.locator('#rosling-time-reveal').click();await expect(page.locator('#rosling-time-result')).toContainText('3.33');
  await page.locator('#rosling-manual').evaluate(el=>{el.value='10';el.dispatchEvent(new Event('input',{bubbles:true}));});await expect(page.locator('#rosling-time-result strong')).toContainText('0 hours');
  await page.locator('[data-view=distribution]').click();await ready(page);await page.locator('#rosling-share-switch').click();await expect(page.locator('#rosling-share-summary')).toContainText('Mean: 2');
  await page.locator('#rosling-same-average [data-action=table]').click();await expect(page.locator('#rosling-same-average .psd-chart-table')).toContainText('0.5');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
});

test('full published histories drive sliders and survive a direct year URL',async({page})=>{
  await fixtures(page,{longHistory:true});await page.goto('/deep-dives/rosling/?lang=en&year=1980');await ready(page);
  await expect(page.locator('#rosling-year')).toHaveAttribute('min','1980');await expect(page.locator('#rosling-year-value')).toHaveText('1980');
  await expect(page.locator('#rosling-health-wealth')).toContainText('WDI · SP.POP.TOTL');
  await page.locator('[data-view=population]').click();await ready(page);await expect(page.locator('#rosling-year')).toHaveAttribute('max','2100');
  await page.locator('#rosling-year').evaluate(el=>{el.value='2100';el.dispatchEvent(new Event('input',{bubbles:true}));});
  await expect(page.locator('#rosling-population-summary')).toContainText('2100');await expect(page.locator('#rosling-population-summary')).toContainText('42,450');
  await page.reload();await ready(page);await expect(page.locator('#rosling-year-value')).toHaveText('2100');
  await page.locator('[data-view=spending]').click();await ready(page);await expect(page.locator('#rosling-year')).toHaveAttribute('min','1980');
});

test('years glide slowly with their labels and preserve position when interrupted',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await fixtures(page);await page.goto('/deep-dives/rosling/?lang=en&year=2018');await ready(page);
  const bubble=page.locator('#rosling-health-wealth circle[data-bubble-id="CZE"]');
  const layout=await page.evaluate(()=>{
    const chart=document.querySelector('#rosling-health-wealth').getBoundingClientRect(),timeline=document.querySelector('.rosling-timeline').getBoundingClientRect(),slider=document.querySelector('#rosling-year').getBoundingClientRect();
    return {below:timeline.top>=chart.bottom,width:timeline.width/chart.width,sliderShare:slider.width/timeline.width};
  });
  expect(layout.below).toBe(true);expect(layout.width).toBeGreaterThan(.98);expect(layout.sliderShare).toBeGreaterThan(.65);
  // Start, wait and measure inside the page: separate browser calls add their own
  // delay to the running animation, so a busy machine measured itself, not the glide.
  const glide=await page.evaluate(async()=>{
    const circle=()=>document.querySelector('#rosling-health-wealth circle[data-bubble-id="CZE"]');
    const running=()=>circle().getAnimations().filter(a=>a.playState==='running');
    const position=()=>{const el=circle(),m=new DOMMatrixReadOnly(getComputedStyle(el).transform);return {x:Number(el.getAttribute('cx'))+m.m41,y:Number(el.getAttribute('cy'))+m.m42};};
    const frame=()=>new Promise(requestAnimationFrame);
    document.querySelector('[data-play]').click();
    const limit=performance.now()+5000;
    while((document.querySelector('#rosling-year-value').textContent!=='2019'||!running().length)&&performance.now()<limit)await frame();
    const year=document.querySelector('#rosling-year-value').textContent,count=running().length,start=position();
    await new Promise(resolve=>setTimeout(resolve,350));
    const middle=position(),progress=circle().getAnimations()[0]?.effect.getComputedTiming().progress;
    const transforms=[...document.querySelectorAll('#rosling-health-wealth [data-bubble-id="CZE"], #rosling-health-wealth [data-bubble-follow="CZE"]')].map(el=>getComputedStyle(el).transform);
    return {year,count,start,middle,progress,transforms};
  });
  expect(glide.year).toBe('2019');expect(glide.count).toBe(1);
  expect(Math.hypot(glide.middle.x-glide.start.x,glide.middle.y-glide.start.y)).toBeGreaterThan(.01);
  expect(glide.progress).toBeLessThan(.75);
  expect(glide.transforms).toHaveLength(3);expect(new Set(glide.transforms).size).toBe(1);
  await page.locator('[data-play]').click();
  // Sample the interruption synchronously: separate browser calls let the
  // running animation advance, which measures elapsed travel rather than a jump.
  const interruption=await page.locator('#rosling-year').evaluate(el=>{
    const sample=()=>{
      const circle=document.querySelector('#rosling-health-wealth circle[data-bubble-id="CZE"]');
      const m=new DOMMatrixReadOnly(getComputedStyle(circle).transform);
      return {x:Number(circle.getAttribute('cx'))+m.m41,y:Number(circle.getAttribute('cy'))+m.m42};
    };
    const before=sample();
    el.value='2022';el.dispatchEvent(new Event('input',{bubbles:true}));
    return {before,after:sample()};
  });
  expect(Math.hypot(interruption.after.x-interruption.before.x,interruption.after.y-interruption.before.y)).toBeLessThan(1);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#rosling-year').evaluate(el=>{el.value='2021';el.dispatchEvent(new Event('input',{bubbles:true}));});
  expect(await bubble.evaluate(el=>el.getAnimations().length)).toBe(0);
});

test('the first screen states the finding, compares two countries and leads with the chart',async({page})=>{
  await fixtures(page);await page.goto('/deep-dives/rosling/?lang=en');await ready(page);
  await expect(page.locator('h1')).toHaveText('People live longer in all 2 countries than in 2015');
  await expect(page.locator('#rosling-finding')).toHaveText('From 2015 to 2023, life expectancy rose by 1.6 years in Czechia and 1.6 in the United States. Czechia has been ahead throughout, now by 3.0 years.');
  // Fixture populations end in 2023, so that is the last year with all three measures.
  await expect(page.locator('#rosling-year-value')).toHaveText('2023');
  const labels=page.locator('#rosling-health-wealth .psd-plot-direct');
  await expect(labels.filter({hasText:'Czechia 79.6'})).toHaveCount(1);await expect(labels.filter({hasText:'United States 76.6'})).toHaveCount(1);
  await expect(page.locator('#rosling-health-wealth .psd-plot-start')).toHaveCount(2);
  const order=await page.evaluate(()=>['[data-play]','#rosling-health-wealth','.rosling-credit-line','#rosling-views'].map(s=>document.querySelector(s).getBoundingClientRect().top));
  expect(order).toEqual([...order].sort((a,b)=>a-b));
  // The same country is never on both sides of the comparison.
  await expect(page.locator('#rosling-compare-country option[value=CZE]')).toHaveCount(0);
  await page.locator('#rosling-country').selectOption('USA');await ready(page);
  await expect(page.locator('#rosling-compare-country')).toHaveValue('CZE');await expect(page).toHaveURL(/compare=CZE/);
  await page.locator('[data-view=progress]').click();await ready(page);
  await expect(page.locator('h1')).toHaveText('Health and wealth: a tribute to Hans Rosling');await expect(page.locator('#rosling-compare')).toBeHidden();await expect(page.locator('#rosling-views')).toBeVisible();
});

test('Play starts the story over, stops on the last year and can be pressed again',async({page})=>{
  test.setTimeout(60_000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const [view,last] of [['journey','2023'],['spending','2024']]){
    await fixtures(page);await page.goto(`/deep-dives/rosling/?lang=en&view=${view}&year=${last}`);await ready(page);
    const play=page.locator('[data-play]'),label=await play.textContent();
    await play.click();await expect(page.locator('#rosling-year-value')).toHaveText('2015');await expect(play).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('#rosling-year-value')).toHaveText(last,{timeout:20_000});
    await expect(play).toHaveAttribute('aria-pressed','false');await expect(play).toHaveText(label);
  }
  expect(errors).toEqual([]);
});

test('every other view opens on its finding and chart, with the lesson after them',async({page})=>{
  await fixtures(page);
  const findings={spending:'The United States spent the most on health per person in 2024, yet people lived longer in 1 of the 1 other countries',
    distribution:'The average Czech pension is 21,094 Kč a month',population:'Czechia: how the ages of the population may change',
    progress:'Czechia: people live 1.8 years longer than in 2015',services:'Czechia: patients pay 15% of health spending out of their own pockets',quiz:'How well do you know Czechia?'};
  for(const [view,finding] of Object.entries(findings)){
    await page.goto(`/deep-dives/rosling/?lang=en&view=${view}`);await ready(page);
    await expect(page.locator('#rosling-stage h2').first()).toHaveText(finding);
    const order=await page.evaluate(()=>['.rosling-section-heading','#rosling-stage figure, #rosling-quiz','.rosling-lesson','.rosling-reading'].map(s=>document.querySelector(s).getBoundingClientRect().top));
    expect(order,view).toEqual([...order].sort((a,b)=>a-b));
  }
});

test('the axis, prices and estimates are explained in Czech without English units',async({page})=>{
  await page.setViewportSize({width:390,height:844});await fixtures(page);await page.goto('/deep-dives/rosling/?lang=cs');await ready(page);
  await expect(page.locator('#rosling-health-wealth .rosling-chart-note')).toContainText('Každé zdvojnásobení HDP je stejný krok doprava');
  await expect(page.locator('#rosling-method dl')).toBeHidden();await page.locator('[data-method]').click();
  await expect(page.locator('#rosling-method dl')).toBeVisible();await expect(page.locator('#rosling-method')).toContainText('označena jako odhad');
  await page.locator('[data-view=progress]').click();await ready(page);
  await expect(page.locator('.rosling-country-evidence').first()).toHaveText('2015: 78 → 2024: 79,8. Změna: 1,8 roku.');
  await expect(page.locator('#rosling-stage')).not.toContainText(/live births|people|source series|official estimates/);
  await expect(page.locator('#rosling-stage .rosling-source').first()).toContainText('8. 9. 2026');
  await page.locator('[data-view=services]').click();await ready(page);await expect(page.locator('.rosling-range')).toHaveCount(3);
  // Red marks only the chosen country, and never its grey bar from before taxes.
  await page.goto('/deep-dives/rosling/?lang=cs&view=distribution&mode=inequality');await ready(page);
  const fills=await page.locator('#rosling-income-inequality svg rect[fill]').evaluateAll(els=>els.map(el=>el.getAttribute('fill')));
  expect(fills.filter(f=>f==='#c93237')).toHaveLength(1);expect(fills.filter(f=>f==='#8b8d83')).toHaveLength(2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
});
