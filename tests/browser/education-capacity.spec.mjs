import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

const dataset = JSON.parse(await readFile("data/education-capacity-international.v1.json", "utf8"));

test("education capacity loads every core country from the comparable source layer", async ({ page }) => {
  const runtimeErrors = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") runtimeErrors.push(message.text()); });

  await page.goto("/deep-dives/education/?lang=en#capacity", { waitUntil: "networkidle" });

  await expect(page.locator("#capacity-body tr")).toHaveCount(7);
  await expect(page.locator("[data-capacity-country]")).toHaveCount(dataset.country_count);
  await expect(page.locator("#capacity-country-body tr")).toHaveCount(dataset.level_count);
  await expect(page.locator("#capacity-country-title")).toHaveText("Czechia · 2024");
  await expect(page.locator("#capacity-country-summary")).toContainText("5/5");
  await expect(page.locator("#education-country option")).toHaveCount(dataset.country_count);

  await page.getByRole("button", { name: /Switzerland/ }).click();
  await expect(page.locator("#capacity-country-title")).toHaveText("Switzerland · 2024");
  await expect(page.locator("#capacity-country-body")).toContainText("556,945");
  await expect(page.locator("#capacity-country-body")).toContainText("35,999");
  await expect(page.locator("#capacity-country-body")).toContainText("4,621");
  await expect(page.locator("#capacity-country-body")).toContainText("15.5*");
  await expect(page.locator('[data-edu-copy="countryLoadBoundary"]')).toContainText("Swiss Federal Statistical Office");

  await page.getByRole("button", { name: /Sweden/ }).click();
  await expect(page.locator("#capacity-country-title")).toHaveText("Sweden · 2024");
  await expect(page.locator("#capacity-country-body")).toContainText("859,847");
  expect(await page.evaluate(() => document.body.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(runtimeErrors).toEqual([]);
});

test("top controls keep benchmark country and money currency in sync", async ({ page }) => {
  await page.goto("/deep-dives/education/?lang=en", { waitUntil: "networkidle" });

  await page.locator("#education-country").selectOption("SWE");
  await expect(page).toHaveURL(/code=SWE/);
  await expect(page.locator("#capacity-country-title")).toHaveText("Sweden · 2024");
  await expect(page.locator('.capacity-benchmark-row[data-capacity-country="SWE"]')).toHaveAttribute("aria-pressed", "true");

  await page.locator("#education-currency").selectOption("EUR");
  await expect(page.locator("#hero-total")).toHaveText(/^EUR\s\d+\.\dbn$/);
  await expect(page.locator("#education-tier-table .chart-source")).toContainText("EUR bn");
  await page.getByRole("tab", { name: "Total" }).click();
  await expect(page.locator("#education-region-chart .chart-source")).toContainText("EUR bn");
  await expect(page.locator("#education-flow .psd-stage-wide")).toContainText("(EUR bn)");
  await page.locator('#flow [data-action="table"]').click();
  await expect(page.locator("#flow .psd-chart-table thead")).toContainText("EUR bn");
});

test("the first screen states the finding and draws the three-stage money flow", async ({ page }) => {
  const education = JSON.parse(await readFile("data/education-deep-dive.v1.json", "utf8"));
  const { ministry, local, headline } = education;
  const one = (value) => value.toFixed(1);
  // The heading says four of every five koruna; it must stay true of the data it sits on.
  expect(Math.round(local.net_czk_bn / headline.consolidated_education_czk_bn * 5)).toBe(4);
  expect(ministry.education_local_transfers_czk_bn / local.net_czk_bn).toBeGreaterThan(0.5);

  await page.goto("/deep-dives/education/?lang=en", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("four of every five koruna");
  await expect(page.locator("#hero-total")).toHaveText(`CZK ${one(headline.consolidated_education_czk_bn)}bn`);

  const node = (id) => page.locator(`#education-flow [data-stage-node="${id}"]`);
  await expect(page.locator("#education-flow [data-stage-node]")).toHaveCount(10);
  await expect(node("ministry")).toContainText(one(ministry.education_actual_czk_bn));
  await expect(node("local")).toContainText(one(local.net_czk_bn));
  await expect(node("own")).toHaveAttribute("aria-label", /calculated/);
  await expect(page.locator("#education-flow-note")).toContainText("not a measure of local taxes");

  await node("ministry").focus();
  await page.keyboard.press("ArrowDown");
  await expect(node("own")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(node("own")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#education-flow .psd-stage-ribbon.is-dim")).not.toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.locator("#education-flow .psd-stage-ribbon.is-dim")).toHaveCount(0);

  await page.locator('#flow [data-action="table"]').click();
  await expect(page.locator("#flow .psd-chart-table tbody tr")).toHaveCount(10);
});

test("a phone lists each stage as a labelled strip without page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/deep-dives/education/?lang=en", { waitUntil: "networkidle" });
  await expect(page.locator("#education-flow .psd-stage-wide")).toBeHidden();
  await expect(page.locator("#education-flow .psd-stage-narrow section")).toHaveCount(3);
  await expect(page.locator("#education-flow .psd-stage-narrow li")).toHaveCount(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test("regions open per learner, keep Prague apart and always state the scope", async ({ page }) => {
  await page.goto("/deep-dives/education/?lang=en", { waitUntil: "networkidle" });
  await expect(page.locator("#region-tab-per-learner")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".region-row")).toHaveCount(15);
  await expect(page.locator(".region-row-average")).toContainText("129,466");
  await expect(page.locator("#education-regions-title")).toHaveText("What the 13 regions spend per learner differs by at most 16%");
  await expect(page.locator("#education-regions-intro")).toContainText("CZK 117,922 in Central Bohemia to CZK 137,068 in Ústí nad Labem");
  await expect(page.locator(".region-row").last()).toContainText("Prague");
  await expect(page.locator("#education-region-note")).toContainText("exclude what municipalities spend themselves");
  await page.getByRole("tab", { name: "Total" }).click();
  await expect(page).toHaveURL(/regionMetric=total/);
  await expect(page.locator(".region-row")).toHaveCount(14);
  await expect(page.locator(".region-row").last()).toContainText("Prague");
  await expect(page.locator("#education-region-note")).toContainText("exclude what municipalities spend themselves");
});

test("the lead gives the total a per-resident scale in the chosen currency and shows the method", async ({ page }) => {
  await page.goto("/deep-dives/education/?lang=en", { waitUntil: "networkidle" });
  await expect(page.locator("#education-lead")).toContainText("CZK 225.7bn of it, or 76%");
  await expect(page.locator("#education-lead")).toContainText("about CZK 34,000 per resident");
  await expect(page.locator("#education-scope")).toContainText("10.80 million people in 2025");
  await expect(page.locator("#education-scope")).toContainText("not a single officially published figure");
  await page.locator("#education-currency").selectOption("EUR");
  await expect(page.locator("#education-lead")).toContainText(/about\sEUR\s1,\d00\sper resident/);
});

test("every chart below the first screen offers its table and data", async ({ page }) => {
  await page.goto("/deep-dives/education/?lang=en", { waitUntil: "networkidle" });
  for (const id of ["school-types", "regions", "capacity"]) {
    await expect(page.locator(`#${id} .psd-chart-rail`)).toHaveCount(1);
    await expect(page.locator(`#${id} .psd-chart-rail`)).toContainText("Data (CSV)");
  }
  await expect(page.locator("#education-tier-table tbody tr").last()).toContainText("296.8");
});

test("the teacher comparison says where its headline does not hold", async ({ page }) => {
  await page.goto("/deep-dives/education/?lang=en", { waitUntil: "networkidle" });
  await expect(page.locator("#benchmark-other-levels")).toContainText("Czechia has 11.1, the second lowest of the six");
  await page.getByRole("button", { name: "Upper secondary" }).click();
  await expect(page.getByRole("button", { name: "Upper secondary" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#capacity-level-note")).toContainText("ISCED 3");
  await expect(page.locator("#capacity-insight")).toContainText("11.1");
});

test("a phone keeps side margins and shows every school level without sideways scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/deep-dives/education/?lang=cs", { waitUntil: "networkidle" });
  for (const id of ["school-types", "regions", "capacity", "method"]) {
    const box = await page.locator(`#${id} h2`).boundingBox();
    expect(box.x, id).toBeGreaterThanOrEqual(12);
  }
  for (const button of await page.locator("[data-capacity-level]").all()) {
    const box = await button.boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  }
  for (const id of ["system", "capacity-czech"]) await page.locator(`#${id} > summary`).click();
  for (const card of await page.locator(".education-kpis article, .capacity-kpis article").all()) {
    const box = await card.boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    expect(box.width).toBeGreaterThan(300);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("Czech shows the register definition in Czech", async ({ page }) => {
  await page.goto("/deep-dives/education/?lang=cs", { waitUntil: "networkidle" });
  await expect(page).toHaveTitle(/^Školství/);
  await page.locator("#capacity-country > summary").click();
  await expect(page.locator('[data-edu-copy="countryLoadBoundary"]')).toContainText("Jedinečné identifikátory");
});

test("international education-capacity source covers every metric and preserves provenance", async () => {
  expect(dataset.country_count).toBe(6);
  expect(dataset.level_count).toBe(5);
  expect(dataset.countries.every((country) => country.coverage.learners_headcount === 5)).toBe(true);
  expect(dataset.countries.every((country) => country.coverage.teaching_fte === 5)).toBe(true);
  expect(dataset.countries.every((country) => country.coverage.schools_or_institutions === 5)).toBe(true);
  expect(dataset.countries.every((country) => country.coverage.learners_per_teaching_fte === 5)).toBe(true);
  expect(dataset.countries.find((country) => country.code === "CHE").levels.every((level) => level.ratio_provenance === "derived_from_eurostat_fte")).toBe(true);
});
