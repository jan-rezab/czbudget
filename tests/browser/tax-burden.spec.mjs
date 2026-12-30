import { expect, test } from "@playwright/test";

const route = "/deep-dives/tax-burden/", data = "**/data/countries/profiles/oecd-key-metrics.v2.json";
const open = async (page, code, lang = "en") => {
  await page.goto(`${route}?code=${code}&lang=${lang}`);
  await expect(page.locator("main")).toHaveAttribute("data-ready", "true");
};
const published = async (page) => (await (await page.request.get(data.slice(2))).json()).countries;

test("the title states the published tax wedge and the square's parts add up to it", async ({ page }) => {
  const countries = await published(page);
  const wedge = countries.CZE.tax.labour.scenarios.find((s) => s.household_type === "S_C0" && s.principal_income === "AW100").metrics.av_tw;
  await open(page, "CZE");
  await expect(page.locator("h1")).toContainText(`${wedge.toFixed(1)}\u00a0% of the cost of an average job in Czechia`);
  await expect(page.locator(".tb-square i")).toHaveCount(100);
  const steps = (await page.locator(".tb-key b").allTextContents()).map((text) => parseFloat(text.replace("−", "-")));
  expect(steps[0]).toBe(100);
  expect(Math.abs(steps[0] + steps[1] - steps[2])).toBeLessThanOrEqual(0.11);
  expect(Math.abs(steps[2] + steps[3] + steps[4] - steps[5])).toBeLessThanOrEqual(0.21);
  expect(Math.abs(100 - steps[5] - wedge)).toBeLessThanOrEqual(0.1);
  await expect(page.locator("#tb-work-scope")).toHaveText("Single worker, no children · average wage · 2025 · % of total labour cost · OECD Taxing Wages 2026");
  await page.locator('[data-tb-pay="AW167"]').click();
  await expect(page.locator('[data-tb-pay="AW167"]')).toBeFocused();
  await expect(page.locator("#tb-work-scope")).toContainText("167 % of the average wage");
  await expect(page.locator("h1")).toContainText(`${wedge.toFixed(1)}\u00a0%`);
});

test("choosing a household ranks countries by it, and every country can be shown", async ({ page }) => {
  await open(page, "GRC");
  await page.locator('[data-tb-home="3"]').click();
  await expect(page.locator("#tb-homes-rank-title")).toContainText("Single parent, two children");
  await expect(page.locator("#tb-homes-rank .is-selected")).toContainText("Greece");
  await page.locator('[data-tb-all="tb-homes-rank"]').click();
  await expect(page.locator("#tb-homes-rank li")).toHaveCount(38);
});

test("tax-wedge matrix conditionally formats each household column", async ({ page }) => {
  await open(page, "GRC");
  const matrix = page.locator("#tb-homes-table");
  await matrix.locator("summary").click();
  await expect(matrix.locator("tbody tr.is-selected th")).toHaveText("Greece");
  const cells = await matrix.locator(".is-heat").evaluateAll((all) => ({ count: all.length, colours: new Set(all.map((cell) => getComputedStyle(cell).backgroundColor)).size }));
  expect(cells.count).toBeGreaterThan(40);
  expect(cells.colours).toBeGreaterThan(5);
  expect(await matrix.locator("tbody tr.is-selected th").evaluate((cell) => getComputedStyle(cell).boxShadow)).not.toBe("none");
});

test("a country without wage data says which figure is missing and leads with tax revenue", async ({ page }) => {
  await open(page, "BGR");
  await expect(page.locator("h1")).toContainText("of GDP in Bulgaria");
  await expect(page.locator("#tb-square")).toContainText("The OECD does not publish taxes on wages for Bulgaria");
  await expect(page.locator("#tb-local-line")).toHaveText("No OECD figure for Bulgaria.");
  await open(page, "COL", "cs");
  await expect(page.locator("#tb-facts")).toContainText("nejnižší z 38");
  await expect(page.locator(".tb-private")).toContainText("S nimi je podíl 18,2");
});

test("section links on a phone stop below the sticky header", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await open(page, "CZE", "cs");
  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  for (const id of ["households", "corporate", "local"]) {
    await page.locator(`.deep-topic-rail a[href="#${id}"]`).evaluate((link) => link.click());
    await expect.poll(() => page.evaluate((section) => document.querySelector(`#${section} h2`).getBoundingClientRect().top - document.querySelector(".deep-topic-rail").getBoundingClientRect().bottom, id)).toBeGreaterThan(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("a failed load is explained and recovers", async ({ page }) => {
  let fail = true;
  await page.route(data, (request) => fail ? request.fulfill({ status: 503 }) : request.continue());
  await page.goto(`${route}?code=CZE&lang=en`);
  await expect(page.locator("#tb-square [role=alert]")).toContainText("The OECD data did not load.");
  fail = false;
  await page.locator("[data-tb-retry]").click();
  await expect(page.locator(".tb-square i")).toHaveCount(100);
});

test("every ranking names its unit, year and source, and the figures download as a table", async ({ page }) => {
  const countries = await published(page);
  await open(page, "CZE");
  for (const id of ["work", "homes", "gdp", "corporate", "carbon", "local"]) {
    await expect(page.locator(`#tb-${id}-scope`)).toContainText(/20\d\d/);
    await expect(page.locator(`#tb-${id}-scope a`).first()).toHaveAttribute("href", /^https:\/\/(data-explorer|www)\.oecd\.org\/.+/);
  }
  await expect(page.locator("#tb-local-line")).toContainText("only about 1 % of all tax");
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("[data-tb-csv]").click()]);
  const rows = (await (await import("node:fs/promises")).readFile(await download.path(), "utf8")).split("\r\n");
  expect(rows[0]).toContain('"country_code","country","indicator","household","value","unit","year","source"');
  expect(rows.filter((row) => row.includes('"tax_to_gdp"'))).toHaveLength(Object.values(countries).filter((c) => Number.isFinite(c.tax?.tax_to_gdp?.value)).length);
});
