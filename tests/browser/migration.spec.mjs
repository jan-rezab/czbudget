import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { drawn } from "../fixtures/block-squares.mjs";
import { EU_MIGRATION_URL, fixture } from "../fixtures/eu-migration.mjs";

const data = fixture();
const open = async (page, query = "?lang=en") => {
  await page.route(EU_MIGRATION_URL, (route) => route.fulfill({ status:200, contentType:"application/json", body:JSON.stringify(data) }));
  const response = await page.goto(`/deep-dives/migration/${query}`, { waitUntil: "networkidle" });
  expect(response?.ok()).toBeTruthy();
  await expect(page.locator("#migration-table-body tr")).toHaveCount(33);
};
const chooseYear = (page, year) => page.locator("#migration-year").evaluate((select, value) => {
  select.value = value; select.dispatchEvent(new Event("change", { bubbles:true }));
}, String(year));

test("EU migration deep dive renders all countries and linked views", async ({ page }) => {
  await open(page);
  const latest = data.eu27.at(-1);
  await expect(page.locator("h1")).toHaveText(`European migration: ${(latest.net / 1e6).toFixed(1)} million more arrivals than departures in the EU in ${latest.year}`);
  await expect(page.locator("#migration-map path[data-country]")).toHaveCount(33);
  await expect(page.locator("#migration-country option")).toHaveCount(34);
  await expect(page.locator("#migration-strip button")).toHaveCount(5);
  await expect(page.locator("#protection-year")).toHaveText("2025");
  await expect(page.locator("#protection-total")).not.toHaveText("—");
  await expect(page.locator("#protection-types article")).toHaveCount(3);
  await expect(page.locator("#migration-protection-chart rect.refugee").first()).toBeVisible();

  await page.locator("#migration-country").selectOption("CZE");
  await expect(page.locator("h1")).toContainText("Czechia");
  await expect(page.locator("#migration-map-readout h3")).toHaveText("Czechia");
  await expect(page.locator("#migration-line-detail")).toContainText("Arrivals");
  await expect(page.locator("#protection-country-name")).toHaveText("Czechia");
  await expect(page.locator("#temporary-total")).toHaveText("10,500");

  await page.locator("#migration-country").selectOption("CHE");
  await expect(page.locator("#migration-map-readout h3")).toHaveText("Switzerland");
  await expect(page.locator("#protection-country-name")).toHaveText("Switzerland");

  await chooseYear(page, 2022);
  await expect(page.locator("h1")).toContainText("2022");
  await expect(page.locator("#migration-map-title")).toContainText("2022");
  await expect(page).toHaveURL(/year=2022/);
});

test("EU migration block towers add up to the published balance", async ({ page }) => {
  await open(page);
  const years = data.eu27.filter((row) => Number.isFinite(row.net));
  await expect(page.locator(".migration-tower")).toHaveCount(years.length);
  await expect(page.locator("#migration-block-scale")).toContainText("100,000 people");
  for (const row of years) {
    const filled = await page.locator(`.migration-tower[data-year="${row.year}"] .blocks i`).evaluateAll((blocks) => blocks.reduce((sum, block) => sum + parseFloat(block.style.getPropertyValue("--fill")) / 100, 0));
    expect(Math.abs(filled * 100_000 - row.net), String(row.year)).toBeLessThan(1_000);
  }
});

test("EU migration countries without a latest balance open on their last one", async ({ page }) => {
  await open(page, "?lang=en&code=GBR");
  await expect(page.locator("h1")).toContainText("the United Kingdom in 2019");
  await expect(page.locator("#migration-year-note")).toContainText("Showing 2019");
  await page.locator("#migration-country").selectOption("PRT");
  await expect(page.locator("h1")).toContainText("Portugal in 2024");
  await page.locator("#migration-country").selectOption("MNE");
  await expect(page.locator("h1")).toContainText("no departures reported for Montenegro");
  await expect(page.locator("#migration-line-chart path.immigration")).not.toHaveCount(0);
});

test("EU migration unit choice reaches every heading and the line chart keeps zero", async ({ page }) => {
  await open(page, "?lang=en&code=CZE");
  await expect(page.locator("#migration-line-chart .migration-zero-line")).toHaveCount(1);
  await expect(page.locator("#migration-line-chart .migration-net-bar.negative")).toHaveCount(4);
  await page.locator('[data-unit="rate"]').click();
  await expect(page.locator("h1")).toContainText("per 1,000 residents");
  await expect(page.locator("#migration-map-title")).toContainText("per 1,000 residents");
  await page.locator('[data-map-metric="emigration"]').click();
  await expect(page.locator("#migration-map-title")).toContainText("Departures");
});

test("EU migration control bar stays sticky and the layout is readable without overflow", async ({ page }) => {
  await open(page);
  await page.locator("#protection").evaluate((section) => section.scrollIntoView({ behavior:"instant" }));
  await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector(".migration-bar").getBoundingClientRect().top - document.querySelector(".site-header").getBoundingClientRect().bottom))).toBeLessThan(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  const smallest = await page.locator("#migration-line-chart text, #migration-protection-chart text").evaluateAll((labels) => Math.min(...labels.map((label) => {
    const svg = label.ownerSVGElement;
    return parseFloat(getComputedStyle(label).fontSize) * svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
  })));
  expect(smallest).toBeGreaterThanOrEqual(11);
});

test("EU migration keeps the four counts apart and says whose number each one is", async ({ page }) => {
  await open(page);
  const cards = page.locator("#counts article");
  await expect(cards).toHaveCount(4);
  await expect(cards.locator("h4")).toHaveText(Array(4).fill("European Union"));
  await expect(page.locator("#arrived-total")).toHaveText("5.89 million");
  await expect(page.locator("#resident-total")).toHaveText("45.0 million");
  await expect(page.locator("#temporary-total")).toHaveText("4.30 million");
  for (const card of await cards.all()) await expect(card.locator("b")).toContainText("per 1,000 residents");
  await expect(page.locator("#migration-plain")).toContainText("returning to their own country and moves between EU countries");
  await expect(page.locator("#migration-hero-source")).toContainText("Data edition: 28 November 2026");

  await expect(page.locator("#temporary-label")).toContainText("30 September 2026");
  await expect(page.locator("#temporary-others")).toContainText("Germany (1,200,000)");

  // A country with its own figures shows them; without them the two one-day cards must name the EU.
  await page.locator("#migration-country").selectOption("ESP");
  await expect(cards.locator("h4")).toHaveText(Array(4).fill("Spain"));
  await expect(page.locator("#temporary-others")).toContainText("own definition");
  await page.locator("#migration-country").selectOption("GBR");
  await expect(cards.locator("h4")).toHaveText(["United Kingdom", "United Kingdom", "European Union", "European Union"]);
  await page.locator("#migration-country").selectOption("POL");
  await expect(page.locator("#migration-hero-source")).toContainText("leave out people from Ukraine");
});

test("EU migration marks breaks in series and offers every year as a download", async ({ page }) => {
  await open(page, "?lang=en&code=CZE");
  await expect(page.locator("#migration-line-chart .migration-break")).toHaveCount(3);
  await expect(page.locator("#migration-trend-quality")).toContainText("2008, 2011, 2013");
  await expect(page.locator("#ranking-note")).toContainText("Poland and Slovakia");
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#migration-csv").click()]);
  const lines = (await readFile(await download.path(), "utf8")).split("\n");
  const latest = data.eu27.at(-1);
  expect(lines[0].split(",")).toHaveLength(20);
  expect(lines.every((line) => line.split(",").length === 20)).toBe(true);
  expect(lines.some((line) => line.startsWith(`European Union,EU27,${latest.year},${latest.immigration},${latest.emigration},${latest.net},`))).toBe(true);
});

test("EU migration squares split arrivals by citizenship and protection by type", async ({ page }) => {
  await open(page);
  const shares = [64, 15, 20, 1];
  await expect(page.locator("#who-title")).toHaveText("Citizenship of people who moved in during 2024: European Union");
  await expect(page.locator("#who-key b")).toHaveText(shares.map((share) => `${share}.0%`));
  // The drawn squares must cover the same shares as the list beside them.
  for (const [index, tone] of ["non_eu", "eu", "own", "unknown"].entries()) expect(await drawn(page.locator("#who-square"), tone)).toBeCloseTo(shares[index], 1);
  for (const [tone, share] of [["refugee", 50], ["subsidiary", 30], ["humanitarian", 20]]) expect(await drawn(page.locator("#protection-square"), tone)).toBeCloseTo(share, 1);
  await page.locator("#migration-country").selectOption("CHE");
  await expect(page.locator("#who-key")).toContainText("Citizens of EU countries");
  await page.locator("#migration-country").selectOption("GBR");
  await expect(page.locator("#who")).toBeHidden();
});
