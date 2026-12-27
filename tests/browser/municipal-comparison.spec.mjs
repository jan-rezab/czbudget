import {test,expect} from "@playwright/test";

test("Prague allocation, plan and outturn stay distinct on mobile",async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto("/municipal-compare.html?lang=cs");
  const totals=page.locator("#comparison .cards dd");
  await expect(totals.last()).toHaveText("14 409");
  await expect(page.locator("#comparison .cards dl > small")).toHaveCount(0);
  await expect(page.locator("#comparison .cards dl + small").first()).toBeVisible();
  await page.locator("#grants").check();
  await expect(totals.last()).toHaveText("22 769");
  await page.locator("#period").selectOption("actual25");
  await expect(page.locator("#comparison h2").first()).toContainText("Skutečnost 2025");
  await expect(page.locator("#comparison-plot .psd-plot-hit")).toHaveCount(6);
  await expect(page.locator("#comparison .scroll table").last()).toContainText("102 969,95");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("year-specific comparison, missing population, service-level current and capital amounts",async({page})=>{
  const csv="municipality_code,municipality,function_code,function,dranst,source_side,budget_side,year,amount_dkk_thousands\n"+
    ["1","3"].flatMap(kind=>Array.from({length:12},(_,i)=>[100+i,"Town "+i,"001","Schools",kind,"UE","expenditure",2026,Number(kind)+i].join(","))).join("\n");
  const base="/data/international-municipalities/denmark-budk32/2026/";
  await page.route("**"+base+"**",route=>route.request().url().endsWith(".csv")?
    route.fulfill({body:csv,contentType:"text/csv"}):route.fulfill({json:{
      coverage:{accepted_rows:24,municipalities:12},downloads:{adopted_budget_csv:{url:base+"1/sample.csv",bytes:csv.length}}
    }}));
  await page.goto("/municipal-compare.html?lang=en&country=DNK&a=100&b=101");
  await page.locator("#download").click();
  await expect(page.locator("#comparison .cards dd").first()).toHaveText("4,000");
  await expect(page.locator("#comparison")).toContainText("11 / 11");
  await page.locator("#part").selectOption("capital");
  await expect(page.locator("#comparison .cards dd").first()).toHaveText("3,000");
  await page.locator("#manual summary").click();
  await page.locator("#people0").fill("100");
  await page.locator("#people1").fill("100");
  await page.locator("#include").check();
  await page.locator("#parentPop").fill("1000");
  await page.locator("#parentCost").fill("5000");
  await page.locator("#excluded").fill("1000");
  await page.locator("#citation").fill("Example census, 2026");
  await page.locator("#adjust button").first().click();
  await expect(page.locator("#comparison .cards dd").last()).toHaveText("44");
  await expect(page.locator("#comparison")).not.toContainText("11 / 11");
  expect(page.url()).not.toContain("census");
});

for (const lang of ["cs","en"]) test("country cards stay in the directory viewport · "+lang,async({page})=>{
  await page.setViewportSize({width:1280,height:800});
  await page.goto("/municipalities/?lang="+lang);
  const cards=page.locator("#country-grid .municipal-country-card");
  await expect(cards.first()).toBeVisible();
  expect(await cards.evaluateAll(nodes=>nodes.every(card=>card.getBoundingClientRect().right<=innerWidth &&
    card.scrollWidth<=card.clientWidth+1))).toBe(true);
});
