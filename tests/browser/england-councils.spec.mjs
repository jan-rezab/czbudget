import { expect, test } from "@playwright/test";

test("England opens on council budgets and fetches payments only on selection", async ({page}) => {
  const requests = [];
  page.on("request", request => {
    if (request.url().includes("/public-data/uk-councils?")) requests.push(request.url());
  });
  await page.goto("/municipalities/england/?lang=en");
  const results = page.locator("#uk-results");
  await expect(results).toContainText("Adur (test)");
  await expect(results).not.toContainText("Welsh council");
  await expect(page.locator("#uk-sheet")).toBeHidden();
  await expect(page.locator("#country-municipality-grid article").first()).toBeVisible();
  await expect(page.locator("#country-municipality-grid article").first().locator("dl")).toHaveCount(0);
  await page.locator("#uk-scope").selectOption("UK");
  await expect(results).toContainText("Welsh council");
  await expect(results).toContainText("£3,000.80");
  await expect(results).not.toContainText(".00");
  await page.locator("#uk-find").fill("Adur");
  await expect(results.locator("a")).toHaveCount(1);
  expect(requests).toHaveLength(0);
  await results.locator("a").click();
  await expect(page.locator("#uk-budget")).toContainText("£52,000");
  await expect(page.locator("#uk-budget")).not.toContainText(".00");
  await expect(page.locator("#uk-list")).toContainText("£1,512.40");
  await expect(page.locator("#uk-list")).toContainText("-£14.56");
  await page.locator("#uk-return").click();
  await expect(page.locator("#uk-find")).toHaveValue("Adur");
  await expect(page).not.toHaveURL(/council=/);
});

test("Czech deep link keeps the alternate figures separate from the missing return", async ({page}) => {
  await page.goto("/municipalities/england/?lang=cs&council=E07000032#payments");
  await expect(page.locator("#uk-note")).toContainText("Chybí výkaz");
  await expect(page.locator("#uk-budget")).not.toContainText(",00");
  await expect(page.locator("#uk-additional")).toContainText("234,50");
  await expect(page.locator("#uk-records")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("England separates actual spending from the three English budget rankings", async ({page}) => {
  await page.goto("/municipalities/england/?lang=en");
  await expect(page.locator("#country-title")).toHaveText("Budgets of English councils");
  const chart=page.locator("#uk-spending [data-chart-component=bar] svg");
  await expect(chart).toBeVisible();
  await expect(page.locator(".municipal-history-kpis article")).toHaveCount(4);
  await expect(page.locator("#uk-reporting")).toContainText("293 submitted returns");
  await page.locator("#uk-authority").selectOption({label:"London councils"});
  await expect(page.locator("#uk-reporting")).toContainText("33 submitted returns");
  await expect(chart).toHaveAttribute("aria-label",/London councils/);
  const cards=page.locator("#budget-rankings article");
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0).locator("li")).toHaveCount(1);
  await expect(cards.nth(2).locator("li").first()).toContainText("Amber Valley");
  await expect(page.locator("#budget-rankings")).not.toContainText("Welsh council");
  await cards.first().locator("a").click();
  await expect(page.locator("#uk-budget")).toContainText("£52,000");
  await expect(page.locator("#uk-list")).toContainText("£1,512.40");
});

test("authority groups filter actuals and lead to a readable council comparison", async ({page}) => {
  await page.goto("/municipalities/england/?lang=en");
  const overview=page.locator("#uk-overviews");
  await expect(overview.locator("tbody tr")).toHaveCount(7);
  await expect(overview.locator("tbody tr").first()).toContainText("293");
  await overview.getByRole("button",{name:"District councils",exact:true}).click();
  await expect(page.locator("#uk-reporting")).toContainText("143 submitted returns");
  await overview.getByRole("searchbox").fill("Burnley");
  await expect(overview.locator(".uk-actuals a")).toHaveCount(1);
  await overview.locator(".uk-actuals a").click();
  const summary=page.locator(".uk-comparison");
  await expect(summary.locator("dd")).toHaveText(["£20,658,000","£20,206,000","+£452,000"]);
  await expect(summary).toContainText("59 of 59");
  await expect(page.locator("#metric")).not.toContainText("RS_");
  await expect(page.locator("#part")).toBeHidden();
  await expect(page.locator("#unit")).toBeHidden();
  await page.locator("#b").selectOption("all");
  await expect(summary).toContainText("142 of 142");
  await page.locator("#b").selectOption({label:"Cambridge"});
  await page.locator("#metric").selectOption({label:"Housing"});
  await expect(summary.locator("dd")).toHaveText(["£2,068,000","£15,965,000","-£13,897,000"]);
  await page.reload();
  await expect(summary.locator(".current")).toContainText("Housing");
  await expect(summary).toContainText("Cambridge");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("Czech council details keep the comparison and service chart accessible",async({page})=>{
  await page.goto("/municipal-compare.html?country=GBR&detail=1&a=E07000117&lang=cs");
  await expect(page.locator(".uk-comparison")).toContainText("Čisté výdaje na služby");
  await page.locator(".uk-methods > summary").click();
  await expect(page.locator("#comparison-plot svg").first()).toBeVisible();
  await expect(page.locator("#municipal-peers .mp-row").first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("annual accounts distinguish absent returns, funding signs and same-code changes",async({page})=>{
  const {accountFixture}=await import("../fixtures/english-accounts.mjs");
  const fixture=accountFixture();
  await page.route("**/england-outturn/**",route=>{
    const path=new URL(route.request().url()).pathname;
    return route.fulfill({body:fixture[path],contentType:path.endsWith(".csv")?"text/csv":"application/json"});
  });
  await page.goto("/municipalities/england/?lang=en&view=authorities");
  await expect(page.locator("#uk-trend-chart [data-chart-component=line]")).toBeVisible();
  await expect(page.locator(".uk-trend")).toContainText("£1,000");
  await expect(page.locator("#uk-year option")).toHaveCount(9);
  await page.locator("#uk-measure").selectOption("retainnndr");
  await expect(page.locator(".uk-facts strong").first()).toHaveText("£21,000");
  await page.locator("#uk-views a").nth(1).click();
  await page.locator("#uk-year").selectOption("2025");
  await page.locator("#uk-league a").filter({hasText:"North Example"}).click();
  await expect(page.locator(".uk-account-head")).toContainText("No submitted return");
  await page.locator("#uk-entity").selectOption("E07000991");
  await page.locator("#uk-measure").selectOption("edu");
  await expect(page.locator(".uk-facts strong").first()).toHaveText("£0");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
