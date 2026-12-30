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
