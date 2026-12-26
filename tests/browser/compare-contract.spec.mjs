import { test, expect } from "@playwright/test";

// The comparison page is contract-driven: data/compare-metrics.v1.json decides
// whether a metric ranks, groups, or refuses. These tests assert the three
// renderers actually differ, because a grouped metric that silently falls back
// to a ranked table is exactly the bug the contract exists to prevent.
// compare-contract.js also folds data/oecd-key-metrics.v1.json into the registry
// at runtime, one oecd_<topic> perimeter per OECD topic.

const page_url = "/comparison.html?lang=cs";

async function openCompare(page) {
  await page.goto(page_url);
  await expect(page.locator("#compare-perimeters .cmp-pill").first()).toBeVisible();
}

test("every perimeter in the registry renders a control", async ({ page }) => {
  await openCompare(page);
  const [registry, oecd] = await page.evaluate(() => Promise.all([
    fetch("data/compare-metrics.v1.json").then((r) => r.json()),
    fetch("data/countries/profiles/oecd-key-metrics.v2.json").then((r) => r.json()),
  ]));
  // compare-contract.js folds the OECD topics in at runtime as oecd_<topic>
  // perimeters; pensions shares the social pill (see topicPerimeter there).
  const oecdPerimeters = new Set(Object.values(oecd.metrics)
    .map((m) => `oecd_${m.topic === "pensions" ? "social" : m.topic}`));
  const expected = [...registry.perimeters.map((p) => p.id), ...oecdPerimeters];
  for (const id of expected) {
    await expect(page.locator(`#compare-perimeters .cmp-pill[data-perimeter="${id}"]`)).toHaveCount(1);
  }
  await expect(page.locator("#compare-perimeters .cmp-pill")).toHaveCount(expected.length);
  await expect(page.locator("#compare-perimeter-note")).not.toBeEmpty();
});

test("a full metric ranks, and missing values sort last without a rank", async ({ page }) => {
  await openCompare(page);
  await expect(page.locator("#compare-contract .cmp-verdict.is-full")).toBeVisible();

  const rows = page.locator("#compare-result .cmp-row");
  expect(await rows.count()).toBe(4);
  await expect(rows.first().locator(".cmp-rank")).toHaveText("01");

  // Values must descend among the rows that carry one.
  const values = await page.locator("#compare-result .cmp-row .cmp-value").allTextContents();
  const numeric = values
    .filter((v) => v.trim() !== "—")
    .map((v) => Number(v.replace(/[^\d,.-]/g, "").replace(/\s/g, "").replace(",", ".")));
  const sorted = [...numeric].sort((a, b) => b - a);
  expect(numeric).toEqual(sorted);
});

test("the October WEO keeps dated actuals, estimates and excluded fiscal perimeters distinct", async ({ page }) => {
  const observation = (country_code, weo_year, value_pct_gdp, status, source_government_perimeter) => ({
    country_code, indicator: "GGX_NGDP", weo_year, value_pct_gdp, status, source_government_perimeter,
  });
  await page.route("**/data/countries/imf-weo-fiscal-2026-10.v1.json", (route) => route.fulfill({ json: {
    source: { edition: "October 2026", url: "https://data.imf.org/Datasets/WEO" },
    period: { weo_years: [2025, 2026] },
    rows: [
      observation("CZE", 2025, 43.1, "actual", "Central Government; Local Government"),
      observation("CZE", 2026, 42.9, "imf_estimate", "Central Government; Local Government"),
      observation("POL", 2026, 49.2, "imf_estimate", "Central Government"),
    ],
  } }));
  await openCompare(page);
  const year = page.locator("#year-select");
  const czech = page.locator("#compare-result li", { has: page.locator('a[href*="czechia"]') });
  const polish = page.locator("#compare-result li", { has: page.locator('a[href*="poland"]') });
  await expect(year).toHaveValue("2025");
  await expect(czech.locator(".cmp-chip")).toHaveText("skutečnost");
  await year.selectOption("2026");
  await expect(czech.locator(".cmp-chip")).toHaveText("odhad MMF");
  await expect(polish.locator(".cmp-absent")).toHaveText("jiný nebo neurčený rozsah vlády");
  await expect(polish.locator(".cmp-value")).toHaveText("—");
  await expect(page.locator("#compare-provenance")).toContainText("October 2026");
});

test("the latest year opens first and an open IMF year is labelled in plain words", async ({ page }) => {
  await page.route("**/data/countries/imf-weo-fiscal-2026-10.v1.json", (route) => route.fulfill({ status: 404, body: "" }));
  await openCompare(page);
  const sovereign = await page.evaluate(() => fetch("data/countries/profiles/sovereign-benchmark.v2.json").then((r) => r.json()));
  const latest = String(sovereign.period.end_year);
  await expect(page.locator("#year-select")).toHaveValue(latest);
  await expect(page.locator(`#year-select option[value="${latest}"]`)).toHaveCount(1);
  for (const code of ["JPN", "ZAF"]) {
    await page.locator("#comparison-country").fill(code);
    await page.locator("#comparison-country").press("Enter");
  }
  const row = (slug) => page.locator("#compare-result li", { has: page.locator(`a[href*="${slug}"]`) });
  await expect(row("japan").locator(".cmp-chip")).toHaveText("odhad MMF");
  await expect(row("zaf").locator(".cmp-chip")).toHaveText("*");
  await expect(page.locator("#compare-result")).toContainText("* = MMF neuvádí, zda jde o konečný údaj");
  await expect(page.locator("#compare-result")).not.toContainText(/unresolved|stav nejasný/);
  await page.locator("#year-select").selectOption("2010");
  await expect(page.locator("#compare-result")).not.toContainText("odhad MMF");
});

test("the explorer can switch to Top 20 and build a custom country set", async ({ page }) => {
  await openCompare(page);
  await page.locator("#year-select").selectOption("2024");
  await page.locator("#comparison-view").selectOption("large");
  await expect(page.locator("#compare-result .cmp-row")).toHaveCount(20);
  // The datalist and the "N × years" figure both come from the sovereign benchmark
  // file the page fetches, so derive them from it rather than pinning a count.
  const sovereign = await page.evaluate(() =>
    fetch("data/countries/profiles/sovereign-benchmark.v2.json").then((r) => r.json()));
  await expect(page.locator("#comparison-country-options option")).toHaveCount(sovereign.countries.length);
  await expect(page.locator("#comparison-coverage-count"))
    .toHaveText(`${sovereign.countries.length} × ${sovereign.period.year_count}`);
  await expect(page.locator("#compare-result .country-flag-svg img").first())
    .toHaveAttribute("src", /assets\/flags\/[a-z]{2}\.svg/);

  const picker = page.locator("#comparison-country");
  await picker.fill("IND");
  await picker.press("Enter");

  await expect(page.locator("#comparison-view")).toHaveValue("selected");
  await expect(page.locator("#comparison-selection .cmp-country-chip")).toHaveCount(5);
  const india = page.locator("#compare-result .cmp-row", {
    has: page.locator('a[href*="ind"]'),
  });
  await expect(india).toHaveCount(1);
  await expect(india.locator(".cmp-rank")).not.toBeEmpty();
});

test("a conditional metric groups and withholds the global rank", async ({ page }) => {
  await openCompare(page);
  await page.locator('[data-metric="health_gf07_pct_gdp"]').click();

  await expect(page.locator("#compare-contract .cmp-verdict.is-conditional")).toBeVisible();
  await expect(page.locator("#compare-result .cmp-warning")).toBeVisible();
  expect(await page.locator("#compare-result .cmp-group").count()).toBeGreaterThan(1);

  // No row may carry a rank number: ranking across groups is the invalid move.
  const ranks = await page.locator("#compare-result .cmp-row .cmp-rank").allTextContents();
  expect(ranks.every((r) => r.trim() === "")).toBe(true);
});

test("Switzerland is grouped away from the tax-funded systems", async ({ page }) => {
  await openCompare(page);
  await page.locator("#comparison-country").fill("CHE");
  await page.locator("#comparison-country").press("Enter");
  await page.locator('[data-metric="health_gf07_pct_gdp"]').click();

  const swissGroup = page.locator("#compare-result .cmp-group", { has: page.locator('a[href*="switzerland"]') });
  const czechGroup = page.locator("#compare-result .cmp-group", { has: page.locator('a[href*="czechia"]') });
  await expect(swissGroup).toHaveCount(1);
  await expect(czechGroup).toHaveCount(1);
  const swissHeading = await swissGroup.locator("h4").textContent();
  const czechHeading = await czechGroup.locator("h4").textContent();
  expect(swissHeading).not.toEqual(czechHeading);
});

test("a national-only metric refuses and its substitute button works", async ({ page }) => {
  await openCompare(page);
  await page.locator('[data-perimeter="municipal"]').click();

  await expect(page.locator("#compare-contract .cmp-verdict.is-refused")).toBeVisible();
  await expect(page.locator("#compare-result .cmp-refusal")).toBeVisible();
  await expect(page.locator("#compare-result .cmp-row")).toHaveCount(0);

  await page.locator("#compare-result .cmp-swap-btn").click();

  // The substitute must land on a metric that actually renders a ranked table.
  await expect(page.locator("#compare-contract .cmp-verdict.is-full")).toBeVisible();
  await expect(page.locator('[data-metric="health_che_pct_gdp"]')).toHaveAttribute("aria-pressed", "true");
  // Default view is the selected set; a health metric's universe is the SHA file, so only
  // selected countries present there render (UKR is not in it). Derive, do not hardcode.
  const health = await page.evaluate(() =>
    fetch("data/countries/profiles/country-health.v2.json").then((r) => r.json()));
  const selected = await page.locator("#comparison-selection [data-remove-country]")
    .evaluateAll((els) => els.map((el) => el.dataset.removeCountry));
  const expected = selected.filter((code) => code in health.countries);
  expect(expected.length).toBeGreaterThan(0);
  const rows = page.locator("#compare-result .cmp-row");
  await expect(rows).toHaveCount(expected.length);
  await expect(rows.first().locator(".cmp-rank")).toHaveText("01");
});

test("a country with no reported value shows absence, not a zero", async ({ page }) => {
  await openCompare(page);
  await page.locator("#comparison-country").fill("NOR");
  await page.locator("#comparison-country").press("Enter");
  await page.locator('[data-perimeter="health_accounts"]').click();
  await page.locator('[data-metric="health_oop_share"]').click();

  const norway = page.locator("#compare-result .cmp-row", { has: page.locator('a[href*="norway"]') });
  await expect(norway).toHaveCount(1);
  await expect(norway.locator(".cmp-absent")).toBeVisible();
  await expect(norway.locator(".cmp-value")).toHaveText("—");
  await expect(norway.locator(".cmp-rank")).toHaveText("");
});

test("the section is bilingual", async ({ page }) => {
  await openCompare(page);
  const csLabel = await page.locator("#compare-metrics .cmp-pill").first().textContent();

  await page.goto("/comparison.html?lang=en");
  await expect(page.locator("#compare-metrics .cmp-pill").first()).toBeVisible();
  const enLabel = await page.locator("#compare-metrics .cmp-pill").first().textContent();

  expect(csLabel.trim()).not.toEqual(enLabel.trim());
  await expect(page.locator("#compare-contract .cmp-field dd").first()).toContainText("full");
});

// The ownership perimeter answers "who runs the hospitals" from national facility
// registers. Only four of the ten known registers carry named records, so the point of
// the grouping is to show that gap rather than to hide it behind an average.

test("the ownership perimeter groups countries by what their register reveals", async ({ page }) => {
  await openCompare(page);
  await page.locator("#comparison-view").selectOption("all");
  await page.locator('[data-perimeter="facility_registers"]').click();

  await expect(page.locator("#compare-contract .cmp-verdict.is-conditional")).toBeVisible();
  await expect(page.locator("#compare-result .cmp-warning")).toBeVisible();

  const groups = await page.locator("#compare-result .cmp-group h4").allTextContents();
  expect(groups.length).toBeGreaterThanOrEqual(2);

  // Every country with a known register appears, loaded or not.
  const networks = await page.evaluate(() =>
    fetch("data/country-provider-networks.v1.json").then((r) => r.json()));
  await expect(page.locator("#compare-result .cmp-row"))
    .toHaveCount(Object.keys(networks.countries).length);

  // Ranking across coverage groups is the invalid move, so no row carries a rank.
  const ranks = await page.locator("#compare-result .cmp-row .cmp-rank").allTextContents();
  expect(ranks.every((r) => r.trim() === "")).toBe(true);
});

test("a register that reveals nothing is shown as absent, not as private", async ({ page }) => {
  await openCompare(page);
  await page.locator("#comparison-view").selectOption("all");
  await page.locator('[data-perimeter="facility_registers"]').click();

  // Great Britain's extract is NHS-only, so it reads 100% public by construction.
  const gb = page.locator("#compare-result .cmp-row", { has: page.locator('a[href*="united-kingdom"]') });
  await expect(gb.locator(".cmp-value")).toContainText("100");

  // Germany has a known register with no named records loaded: no value, never a zero.
  const de = page.locator("#compare-result .cmp-row", { has: page.locator('a[href*="germany"]') });
  await expect(de.locator(".cmp-absent")).toBeVisible();
  await expect(de.locator(".cmp-value")).toHaveText("—");
});

test("unresolved ownership is reported as its own metric", async ({ page }) => {
  await openCompare(page);
  await page.locator('[data-perimeter="facility_registers"]').click();
  await page.locator('[data-metric="hospital_unresolved_share"]').click();

  // The register changes over time; reconcile the displayed share to native counts.
  const ownership = await (await page.request.get("/data/hospital-ownership.v1.json")).json();
  const czech = ownership.countries.CZE;
  expect(czech.facility_count).toBeGreaterThan(0);
  expect(czech.owner_class.unknown).toBeGreaterThan(0);
  const expected = Math.round(czech.owner_class.unknown / czech.facility_count * 1000) / 10;
  const cz = page.locator("#compare-result .cmp-row", { has: page.locator('a[href*="czechia"]') });
  await expect(cz.locator(".cmp-value")).toHaveText(new RegExp(`^${expected.toFixed(1).replace(".", "[,.]")}\\s*%$`));
});
