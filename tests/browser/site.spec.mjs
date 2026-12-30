import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mockPublishedCoverage } from "../fixtures/published-coverage.mjs";
import { readFile, readdir } from "node:fs/promises";
import { formatCount, loadExpectedCounts } from "../../scripts/lib/expected-counts.mjs";
import { readDataJSON } from "../../scripts/lib/static-asset-source.mjs";
import { fileURLToPath } from "node:url";

// Published totals are measured from the artifacts the site serves, never typed
// out here. Hard-coding them is why this suite spent releases failing against a
// stale "387,346" while the tree published a different number; asserting the
// measured value against what the page renders is the check that actually
// matters. See scripts/lib/expected-counts.mjs.
// Each test owns its browser context and only reads shared datasets. Splitting
// the two long desktop/mobile file queues keeps all four cloud workers useful.
test.describe.configure({ mode: 'parallel' });
// Coverage pages now consume these published APIs. Replay their recorded contracts
// as in the focused coverage tests; the browser server has no warehouse credentials.
test.beforeEach(async ({ page }) => { await mockPublishedCoverage(page); });
const counts = await loadExpectedCounts();
// Checkout first; datasets served from the static-asset packs are read from the lock.
const readJson = (relative) => readDataJSON(relative, { root: fileURLToPath(new URL("../..", import.meta.url)) });

// The country profile datasets are published outside this repository, so the expected
// counts come from the same response the page reads.
const published = async (page, name) => {
  const response = await page.request.get(`/data/countries/profiles/${name}.v2.json`);
  expect(response.ok(), name).toBe(true);
  return response.json();
};

// The homepage shows the twenty most populous profiles (homepage-v2.js cards(),
// commit d884c3fb4c); derive that list from the benchmark the page fetches so the
// check never goes stale. Population mirrors populationMillions() in homepage-v2.js.
const benchmark = await readJson("data/countries/profiles/sovereign-benchmark-slim.v2.json");
const benchmarkValue = (code, key, year) => benchmark.series.find((s) => s.country_code === code)?.metrics[key]?.values.find((v) => v.year === year)?.value ?? null;
const populationMillions = (code) => {
  const gdp = benchmarkValue(code, "nominal_gdp_usd_bn", benchmark.period.end_year), perCapita = benchmarkValue(code, "gdp_per_capita_usd", benchmark.period.end_year);
  return Number.isFinite(gdp) && Number.isFinite(perCapita) && perCapita > 0 ? gdp * 1000 / perCapita : null;
};
const homepageCountryCodes = benchmark.countries
  .map((c) => ({ code: c.country_code, population: populationMillions(c.country_code) }))
  .filter((row) => Number.isFinite(row.population))
  .sort((a, b) => b.population - a.population)
  .slice(0, 20)
  .map((row) => row.code);

// The registry is the canonical sovereign universe every artifact must resolve to
// (scripts/validate-invariants.mjs); the homepage count is reconciled against it.
const countryRegistry = await readJson("data/registry/countries.v1.json");

// global-nav.js loadCoverage() fills the header country menu from this file, so the
// menu size is measured from it rather than typed here (191 -> 195 moved it once).
const countryParity = await readJson("data/countries/profiles/country-parity.v2.json");

// The Coverage header prints the cumulative structured-row count from
// data/coverage-metrics.v1.json, capped at "100M+" with the exact integer in the
// title attribute (site-pages.js renderDataHealth).
const coverageMetrics = (await readJson("data/coverage-metrics.v1.json")).metrics;
const qualityReport = await readJson("data/data-quality-report.v1.json");
const structuredRowsProcessed = Number(coverageMetrics.cumulative_structured_rows_processed);
const structuredRowsLabel = structuredRowsProcessed >= 100_000_000 ? "100M+" : formatCount(structuredRowsProcessed);

const routes = [
  ["homepage", "/?lang=cs"],
  ["comparison", "/comparison.html?lang=cs"],
  ["methodology", "/methodology.html?lang=cs"],
  ["about", "/about.html?lang=cs"],
  ["country", "/country.html?code=CZE&lang=cs"],
  ["Brazil country coverage", "/countries/brazil/?lang=en"],
  ["capitals", "/eu-capitals.html?lang=cs"],
  ["international municipalities", "/municipalities/?lang=cs"],
  ["Czech municipalities", "/municipalities/czechia/?lang=cs"],
  ["Polish municipalities", "/municipalities/poland/?lang=cs"],
  ["Norwegian municipalities", "/municipalities/norway/?lang=en"],
  ["Dutch municipalities", "/municipalities/netherlands/?lang=en"],
  ["Finnish municipalities", "/municipalities/finland/?lang=en"],
  ["deep dives", "/deep-dives/?lang=cs"],
  ["transportation deep dive", "/deep-dives/transportation/?code=CZE&lang=cs"],
  ["health deep dive", "/deep-dives/health/?code=CZE&lang=cs"],
  ["state-owned enterprises deep dive", "/deep-dives/state-owned-enterprises/?lang=cs"],
  ["ageing deep dive", "/deep-dives/ageing/?code=CZE&lang=cs"],
  ["EU migration deep dive", "/deep-dives/migration/?lang=cs"],
  ["state budget", "/cesky-rozpocet.html?lang=cs"],
  ["municipality", "/cz/municipalities/praha/?lang=cs"],
  ["region", "/cz/kraje/praha/?lang=cs"],
  ["directory", "/cz/municipalities/?lang=cs"],
  ["cities", "/cz/mesta/?lang=cs"],
];

for (const [name, path] of routes) {
  test(`${name} renders without serious accessibility or runtime failures`, async ({ page }) => {
    // Full-page axe analysis of large coverage/budget tables needs a larger cloud budget.
    if (["methodology", "state budget", "municipality", "state-owned enterprises deep dive"].includes(name)) test.setTimeout(300_000);
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") failures.push([message.text(), message.location().url.split(/[?#]/)[0]]);
    });
    const profile = name === "municipality";
    let style, populationReference;
    if (profile) page.on("response", response => {
      const ref = new URL(response.url());
      if (ref.pathname === "/public-data/municipal-reference" &&
          ref.searchParams.get("country") === "CZE" && ref.searchParams.get("year") === "2025") populationReference = response;
      if (response.request().resourceType() === "stylesheet" && new URL(response.url()).pathname === "/cz-budget.css") style = response;
    });
    const response = await page.goto(path, { waitUntil: profile ? "load" : "networkidle" });
    expect(response?.ok()).toBeTruthy();
    await expect(page.locator("body")).toBeVisible();
    if (name === "methodology") {
      // Audit the populated atlas and municipal index, never just their loading states.
      await expect(page.locator("#transparency-atlas .atlas-table tbody tr")).toHaveCount(counts.pinned.sovereignCountries, { timeout: 45_000 });
      await expect(page.locator("#bi-rows .bi-row summary").first()).toBeVisible({ timeout: 45_000 });
    }
    if (profile) {
      // Wait for the asynchronously imported panels that axe must actually audit.
      await expect(page.locator("#profile-history-chart svg")).toBeVisible({ timeout: 45_000 });
      await expect(page.locator("#municipal-peers .mp-row").first()).toBeVisible({ timeout: 45_000 });
      await expect(page.locator("#municipal-grants .mg-wrap h2")).toBeVisible({ timeout: 45_000 });
      expect(populationReference?.ok(), "The municipal population lookup succeeded").toBe(true);
      expect(await populationReference.json()).toMatchObject({country:"CZE"});
      expect(style?.ok(), "The browser loaded the imported budget stylesheet").toBe(true);
      // axe 4.13 re-fetches @import "./cz-budget.css" relative to the document
      // instead of municipal-expanded-profile.css. Only its extra XHR needs
      // the URL that the browser already resolved and loaded successfully.
      await page.route(new URL("./cz-budget.css", page.url()).href, route =>
        route.request().resourceType() === "xhr" && route.request().method() === "GET"
          ? route.continue({ url: style.url() })
          : route.fallback());
    }
    expect(failures).toEqual([]);
    const results = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
    const serious = results.violations.filter((item) => ["serious", "critical"].includes(item.impact));
    expect(serious).toEqual([]);
    expect(failures).toEqual([]);
  });
}

test("a missing page shows the shared 404 page and common country guesses redirect", async ({ page }) => {
  const missing = await page.goto("/no/such/page?lang=en", { waitUntil: "load" });
  expect(missing.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Page not found");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.locator(".global-nav")).toBeVisible();
  await page.goto("/countries/hungary?lang=en");
  await expect(page).toHaveURL(/\/countries\/hun\?lang=en/);
  await page.goto("/country.html?code=HUN&lang=en");
  await expect(page).toHaveURL(/\/countries\/hun\?lang=en/);
});

test("language state survives navigation", async ({ page }) => {
  await page.goto("/?lang=en", { waitUntil: "load" });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.goto("/country.html?code=DEU&lang=en", { waitUntil: "load" });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#country-name")).toContainText("Germany");
});

test("header logo links to the canonical homepage URL", async ({ page }) => {
  await page.goto("/comparison.html?lang=en", { waitUntil: "load" });
  const logo = page.locator("psd-site-header a.brand");
  await expect(logo).toHaveAttribute("href", "/?lang=en");
  await logo.click();
  await expect(page).toHaveURL("http://127.0.0.1:4173/?lang=en");
});

test("country links are readable and data-layer cards keep accessible contrast", async ({ page }) => {
  await page.goto("/country.html?code=CHE&lang=en", { waitUntil: "load" });
  // A ?lang= URL canonicalises to itself. Pointing it at the bare path made the hreflang
  // alternates canonicalise away, so search engines dropped the language pair entirely.
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://publicspendingdata.org/countries/switzerland?lang=en");
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", "https://publicspendingdata.org/countries/switzerland");
  const colors = await page.locator(".parity-grid article").first().evaluate((card) => ({
    background: getComputedStyle(card).backgroundColor,
    foreground: getComputedStyle(card).color,
    detail: getComputedStyle(card.querySelector("p")).color,
  }));
  expect(colors).toEqual({background:"rgb(255, 255, 255)",foreground:"rgb(23, 36, 31)",detail:"rgb(79, 90, 85)"});
  await page.locator("#country-switch").selectOption("DEU");
  await expect(page).toHaveURL(/\/countries\/germany\?lang=en$/);
  await expect(page.locator("#country-name")).toContainText("Germany");
  await page.goto("/?lang=en", { waitUntil: "networkidle" });
  // Homepage cards are the twenty most populous profiles plus one "Open all comparisons"
  // card; the full directory lives in comparison.html and the header country menu.
  const expectedCardHrefs = await page.evaluate((codes) => codes.map((code) => window.PSDCountryRoutes.href(code, "en")), homepageCountryCodes);
  const countryCards = page.locator("#country-cards a.country-card-link:not(.country-card-more)");
  await expect(countryCards).toHaveCount(homepageCountryCodes.length);
  expect(await countryCards.evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual(expectedCardHrefs);
  await expect(page.locator("#country-cards a").first()).toHaveAttribute("href", expectedCardHrefs[0]);
  await expect(page.locator("#country-cards a")).toHaveCount(homepageCountryCodes.length + 1);
  await expect(page.locator("#country-cards a.country-card-more")).toHaveAttribute("href", /comparison\.html\?lang=en$/);
  await expect(page.locator('#country-cards a[href="/countries/japan?lang=en"]')).toContainText("Japan");
  // Greece and Czechia sit outside the top twenty by population; their readable slugs
  // are checked where they still render, in the header country menu.
  await expect(page.locator('.country-menu:not(.municipality-menu) .country-menu-panel a[href="/countries/greece?lang=en"]')).toContainText("Greece");
  await expect(page.locator('.country-menu:not(.municipality-menu) .country-menu-panel a[href="/countries/czechia?lang=en"]')).toContainText("Czechia");
  await expect(page.locator('a[href*="country.html?code="]')).toHaveCount(0);
});

test("new countries expose the full national dashboard and native spending", async ({ page }) => {
  for (const [slug, name, rows] of [["finland","Finland",10],["brazil","Brazil",10],["spain","Spain",10],["japan","Japan",15],["netherlands","Netherlands",10],["norway","Norway",10]]) {
    await page.goto(`/countries/${slug}/?lang=en`, {waitUntil:"load"});
    await expect(page.locator("#country-name")).toContainText(name);
    await expect(page.locator("#country-spending-root .spending-row")).toHaveCount(rows);
    await expect(page.locator("#country-spending-root")).toContainText("Where the money goes");
    await expect(page.locator("#balance-chart")).toBeVisible();
  }
});

test("global macro profiles expose sourced IMF data and explicit module gaps", async ({ page }) => {
  await page.goto("/countries/afg?lang=en", {waitUntil:"load"});
  await expect(page.locator("#country-name")).toHaveText("Afghanistan");
  await expect(page.locator("#balance-chart")).toBeVisible();
  // A country with few loaded modules gets the basic profile: a note, then only sections with data.
  await expect(page.locator("#country-dashboard-index")).toContainText("We have IMF figures for this country");
  await expect(page.locator("#country-dashboard-index")).toContainText("We do not have the national budget");
  await expect(page.locator("#country-subtitle")).toContainText("AFN");
  for (const id of ["scope", "tax-detail", "oecd-benchmark", "spending", "healthcare", "social-system", "transportation", "data-parity"]) await expect(page.locator(`#${id}`)).toBeHidden();
  await expect(page.locator(".country-context-rail a")).toHaveText(["Overview", "Public finance", "Revenue", "Economy", "Demography", "Sources"]);
  await expect(page.locator("main")).not.toContainText("could not be loaded");
  await expect(page.locator("#source-cards")).toContainText("International Monetary Fund");
});

test("a country without fiscal data shows its projection and no empty tiles", async ({ page }) => {
  await page.goto("/countries/cub?lang=en", {waitUntil:"load"});
  await expect(page.locator("#country-name")).toHaveText("Cuba");
  await expect(page.locator("#country-dashboard-index")).toContainText("We have no public finance data for this country");
  await expect(page.locator("#country-kpis")).toBeHidden();
  await expect(page.locator(".country-hero-aside")).toBeHidden();
  await expect(page.locator("#country-dashboard-index")).toContainText("We only have population projections");
  await expect(page.locator("main > section:visible")).toHaveCount(3);
  await page.locator("#demography").scrollIntoViewIfNeeded();
  await expect(page.locator("#demography")).toContainText("UN World Population Prospects 2024, medium variant");
  await expect(page.locator("#demography")).toContainText("All values are projections, not counts.");
});

test("a profile downloads the projections of all countries only when the reader gets near them", async ({ page }) => {
  let requested = 0;
  page.on("request", request => { if (request.url().includes("country-demography.v2.json")) requested++; });
  await page.goto("/countries/germany?lang=en", {waitUntil:"networkidle"});
  await expect(page.locator("#demography")).toBeVisible();
  expect(requested).toBe(0);
  await page.locator("#demography").scrollIntoViewIfNeeded();
  await expect(page.locator("#demography .demography-year")).toHaveCount(5);
  expect(requested).toBe(1);
  await page.goto("/countries/ken?lang=en", {waitUntil:"load"});
  await page.locator("#demography").scrollIntoViewIfNeeded();
  await expect(page.locator('#demography a[href$="demography/ken.v2.json"]')).toBeVisible();
});

test("open IMF years are labelled on the country profile", async ({ page }) => {
  await page.goto("/countries/japan?lang=en", {waitUntil:"load"});
  await expect(page.locator("#year-switch")).toHaveValue(String(benchmark.period.end_year));
  await expect(page.locator("#country-kpis")).toContainText(`${benchmark.period.end_year} · estimate`);
  await page.goto("/countries/zaf?lang=cs", {waitUntil:"load"});
  await expect(page.locator(".country-hero-aside")).toContainText("* MMF neuvádí, zda jde o konečný údaj");
  await expect(page.locator("main")).not.toContainText(/unresolved|not_available/);
  await page.goto("/countries/germany?lang=en", {waitUntil:"networkidle"});
  await expect(page.locator("#country-kpis")).not.toContainText(/estimate|IMF does not say/);
});

test("a failed data request says so and offers a retry", async ({ page }) => {
  await page.route("**/data/countries/profiles/sovereign-benchmark.v2.json", route => route.fulfill({status: 503, body: ""}));
  await page.goto("/countries/afg?lang=en", {waitUntil:"load"});
  await expect(page.locator("#country-load-error")).toContainText("could not be loaded");
  await expect(page.locator("#country-load-error button")).toBeVisible();
});

test("English remains selected when a municipality card is opened", async ({ page }) => {
  await page.goto("/municipalities/?lang=en", { waitUntil: "networkidle" });
  await page.locator("#country-filter").selectOption("CZE");
  await page.locator("#municipality-search").fill("Abertamy");
  const card = page.locator("#municipality-grid .municipality-card");
  await expect(card).toHaveCount(1);
  await card.click({ position: { x: 12, y: 12 } });
  await expect(page).toHaveURL(/\/cz\/municipalities\/abertamy\/\?lang=en/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("state budget translates its Czech static body on an initial English visit", async ({ page }) => {
  await page.goto("/cesky-rozpocet.html?lang=en", { waitUntil: "load" });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".budget-hero h1")).toHaveText("Czech state budget");
  await expect(page.locator(".budget-hero")).toContainText("Twenty-five years of revenue and expenditure");
  await expect(page.locator(".finance-structure-section")).toContainText("Revenue and expenditure. The full picture.");
  await expect(page.locator("#revenue-pie-legend button")).toHaveCount(7);
  await expect(page.locator("#expenditure-pie-legend button")).toHaveCount(7);
  await expect(page.locator('#expenditure-pie-legend button', {hasText:"Debt servicing"})).toContainText("110.0");
  await expect(page.locator("#finance-revenue-total")).toHaveText("2,117.8");
  await expect(page.locator("#finance-expenditure-total")).toHaveText("2,427.8");
  await page.locator('#expenditure-pie-legend button', {hasText:"Economy and infrastructure"}).click();
  await expect(page.locator("#expenditure-pie-detail")).toContainText("Transport");
  await expect(page.locator(".budget-side-nav")).toContainText("Money flow");
  await expect(page.locator(".budget-side-nav")).not.toContainText("Tok peněz");
  await expect(page.locator("#rozpocet-v-case .section-heading").first()).toContainText("Actual cash outturn for 2001–2025");
  await expect(page.locator("#rozpocet-v-case .section-heading").first()).not.toContainText("Skutečné pokladní plnění");
});

test("state-budget revenue stays finite against the aggregate-only production contract", async ({ page }) => {
  await page.route("**/data/czech-budget.v1.json", async (route) => {
    const response = await route.fetch();
    const dataset = await response.json();
    delete dataset.tax_detail;
    await route.fulfill({ response, json:dataset });
  });
  await page.goto("/cesky-rozpocet.html?lang=en#cesko", { waitUntil:"load" });
  await expect(page.locator("#revenue-pie-legend button")).toHaveCount(7);
  await expect(page.locator('#revenue-pie-legend button', {hasText:"Personal income tax"})).toContainText("196.0");
  expect(await page.locator(".finance-structure-section, #income-stack-chart").allTextContents()).not.toContain("NaN");
  expect(await page.locator("#revenue-pie-chart, #income-stack-chart").evaluateAll((nodes) => nodes.map((node) => node.innerHTML).join(""))).not.toContain("NaN");
});

test("comparison and coverage live outside the homepage", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/?lang=en", { waitUntil: "networkidle" });
  await expect(page.locator("#compare")).toHaveCount(0);
  await expect(page.locator("#method")).toHaveCount(0);
  await expect(page.locator(".home-hero .primary-button")).toBeVisible();
  await expect(page.locator(".glorious-footer .footer-hlidac")).toHaveAttribute("href", "https://www.hlidacstatu.cz/");

  await page.goto("/comparison.html?lang=en", { waitUntil: "load" });
  // Comparison starts as a small editable country set; Top 20 remains an
  // alternate explorer view rather than the page's information architecture.
  await expect(page.locator("#compare-result .cmp-row")).toHaveCount(4);
  await expect(page.locator("#comparison-selection .cmp-country-chip")).toHaveCount(4);
  await expect(page.locator("#comparison-country-options option")).toHaveCount(counts.pinned.sovereignCountries);
  await expect(page.locator("#compare-provenance")).toContainText("How this view is sourced");
  await expect(page.locator("#fiscal-architecture-body")).toHaveCount(0);
  await expect(page.locator('[data-global-nav="compare"]')).toHaveClass(/active/);

  await page.goto("/methodology.html?lang=en", { waitUntil: "load" });
  await expect(page.locator(".status-header")).toContainText("Coverage");
  await expect(page.locator(".status-volume")).toContainText("Structured rows processed");
  await expect(page.locator("#status-data-total")).toHaveText(structuredRowsLabel);
  await expect(page.locator("#status-data-total")).toHaveAttribute("title", formatCount(structuredRowsProcessed));
  // Validated facts, directory, itemized, entity rows, country-years, ledger rows.
  await expect(page.locator("#data-health-root .data-health-kpis article")).toHaveCount(6);
  const verifiedDataRelease = qualityReport.status === "passed" && qualityReport.release_id && Number.isFinite(Date.parse(qualityReport.verified_at)) && qualityReport.build_mode !== "local";
  const healthStatus = page.locator("#data-health-root .data-health-status");
  if (verifiedDataRelease) {
    const publishedAudit = qualityReport.build_mode === "published-release-audit";
    await expect(healthStatus).toContainText(`${publishedAudit ? "Verified published-data audit" : "Verified data release"}: ${qualityReport.release_id}`);
    if (publishedAudit) {
      await expect(page.locator("#data-health-root")).toContainText("Verification scope:");
      await expect(page.locator("#data-health-root")).toContainText(qualityReport.verification_scope.en);
      await expect(page.locator("#data-health-root")).toContainText("Verified:");
      for (const release of qualityReport.published_releases) {
        await expect(page.locator("#data-health-root details")).toContainText(`${release.dataset}: ${release.release_id}`);
      }
    }
  } else {
    await expect(healthStatus).toContainText("Historical local check · verification date and data release ID unavailable");
    await expect(healthStatus).not.toContainText("Checks passed");
  }
  await expect(page.locator("#data-health-root")).toContainText(formatCount(counts.municipalUnitsInScope));
  await expect(page.locator("#data-health-root")).toContainText("Municipalities · directory / headlines");
  await expect(page.locator("#data-health-root")).toContainText("Municipalities · itemized budgets");
  // The itemized tile counts only what the site publishes; warehouse-only
  // countries are reported alongside it, never folded into the published tally.
  await expect(page.locator("#data-health-root")).toContainText(`${formatCount(counts.itemizedPublishedProfiles)} profiles`);
  await expect(page.locator("#data-health-root")).toContainText(`${formatCount(counts.itemizedWarehouseOnlyProfiles)} in warehouse`);
  await expect(page.locator("#data-health-root .data-health-kpis article", { hasText: "Municipalities · itemized budgets" })).toContainText(String(counts.publishedItemizedCountries));
  await expect(page.locator("#data-health-root")).toContainText("66");
  // The atlas waits for freshness (12s) and parallel live layers (two 12s attempts).
  await expect(page.locator("#surface-coverage-atlas .surface-map")).toBeVisible({ timeout: 45_000 });
  await expect(page.locator("#accounting-boundaries")).toContainText("Accounting boundaries in each country");
  await expect(page.locator("#fiscal-architecture-body tr")).toHaveCount(counts.pinned.sovereignCountries);
  await expect(page.locator("#surface-coverage-atlas [data-surface-country]")).toHaveCount(counts.pinned.sovereignCountries);
  await expect(page.locator("#transparency-atlas .atlas-map")).toBeVisible();
  await expect(page.locator(".coverage-matrix tbody tr")).toHaveCount(counts.pinned.sovereignCountries);
  // One node per country and coverage category (site-pages.js coverageCategories:
  // fiscal, health, geo, municipalities, municipalHistory, transport, budgetDetail).
  const coverageCategoryCount = await page.locator(".coverage-matrix thead [data-coverage-category]").count();
  expect(coverageCategoryCount).toBe(7);
  await expect(page.locator(".coverage-matrix [data-coverage-node]")).toHaveCount(counts.pinned.sovereignCountries * coverageCategoryCount);
  await expect(page.locator('[data-coverage-country="DEU"][data-coverage-node="municipalities"]')).toContainText("10,756");
  await expect(page.locator('[data-coverage-country="NOR"][data-coverage-node="municipalHistory"]')).toContainText("2015–2025");
  await expect(page.locator('[data-coverage-country="CZE"][data-coverage-node="municipalHistory"]')).toContainText("2010–2025");
  await expect(page.locator('[data-coverage-country="CZE"][data-coverage-node="budgetDetail"]')).toContainText(formatCount(counts.pinned.itemizedAnchors.CZE));
  await expect(page.locator('[data-coverage-country="NLD"][data-coverage-node="budgetDetail"]')).toContainText("342");
  // Countries loaded into the production warehouse but not published on the site
  // must say exactly that. Rendering them as a bare count overstated coverage;
  // letting them fall through to "— / not researched" understated it.
  await expect(page.locator(".coverage-matrix .coverage-warehouse-only")).toHaveCount(counts.warehouseOnlyCountries);
  for (const code of counts.warehouseOnlyCountryCodes) {
    const cell = page.locator(`[data-coverage-country="${code}"][data-coverage-node="budgetDetail"]`);
    const warehouseProfiles = Number(counts.itemizedCoverageByCode.get(code).warehouse_profile_count);
    await expect(cell, `${code} itemized coverage`).toHaveClass(/coverage-warehouse-only/);
    await expect(cell, `${code} itemized coverage`).toContainText("Loaded in warehouse");
    await expect(cell, `${code} itemized coverage`).toContainText(`${formatCount(warehouseProfiles)} profiles · not published on site`);
    await expect(cell, `${code} itemized coverage`).not.toContainText("not researched");
  }
  await expect(page.locator(".coverage-legend")).toContainText("Loaded in warehouse · not published");
  await page.locator('[data-coverage-country="SWE"][data-coverage-node="municipalities"]').click();
  await expect(page.locator("#coverage-selection-title")).toContainText("Sweden · Municipalities · directory / headlines");
  await expect(page.locator("#coverage-source-list article")).toHaveCount(1);
  await expect(page.locator("#method-source-rows tr")).toHaveCount(1);
  await expect(page.locator("#method-country-filter")).toHaveValue("SWE");
  await page.locator('[data-coverage-country="DEU"][data-coverage-node="budgetDetail"]').click();
  await expect(page.locator("#coverage-selection-title")).toContainText("Germany · Municipalities · itemized budgets");
  await expect(page.locator("#coverage-source-list")).toContainText("Regionaldatenbank");
  await expect(page.locator("#method-source-rows tr")).toHaveCount(1);
  await expect(page.locator("#method-source-rows tr")).toContainText("eleven German cities");
  await expect(page.locator("#method-source-rows tr code").first()).toContainText("municipal_itemized");
  await expect(page.locator("#municipal-transparency")).toContainText("195");
  await expect(page.locator("#municipal-transparency .atlas-kpis strong").first()).toHaveText("195/195");
  await expect(page.locator("#municipal-transparency")).toContainText("125");
  await expect(page.locator("#municipal-transparency")).toContainText("South Korea");
  await expect(page.locator("#atlas-mode")).toHaveValue("readiness");
  await expect(page.locator("#atlas-row-cz td").nth(0)).toHaveText("82");
  await expect(page.locator("#atlas-row-cz td").nth(1)).toHaveText("62");
  await expect(page.locator("#atlas-row-cz .atlas-load")).toHaveText("Loaded");
  await expect(page.locator("#atlas-row-nz .atlas-load")).toHaveText("Loaded");
  await expect(page.locator(".atlas-table tbody tr").first()).toContainText("Brazil");
  await page.locator('.atlas-sort[data-sort="country"]').click();
  await expect(page.locator(".atlas-table tbody tr").first()).toContainText("Afghanistan");
  await page.locator('.atlas-sort[data-sort="country"]').click();
  await expect(page.locator(".atlas-table tbody tr").first()).toContainText("Zimbabwe");
  await expect(page.locator('.atlas-country[data-iso="ar"]')).toHaveCSS("fill", "rgb(215, 197, 142)");
  await page.locator('.atlas-country[data-iso="cz"]').focus();
  await expect(page.locator(".atlas-tooltip")).toContainText("62 OBS central government + 20 municipal bonus");
  await expect(page.locator('[data-global-nav="method"]')).toHaveClass(/active/);
});

test("municipality country pages open their own methodology records", async ({ page }) => {
  await page.goto("/municipalities/finland/?lang=en", { waitUntil: "load" });
  const methodologyLink = page.locator('[data-global-nav="method"]');
  await expect(methodologyLink).toHaveAttribute("href", /methodology\.html\?lang=en&country=FIN#sources$/);

  await methodologyLink.click();
  await expect(page).toHaveURL(/methodology\.html\?lang=en&country=FIN#sources$/);
  await expect(page.locator("#method-country-filter")).toHaveValue("FIN");
  await expect(page.locator("#method-source-rows tr")).toHaveCount(12);
  await expect(page.locator("#method-source-rows")).toContainText("Municipalities · directory and headline finance");
  await expect(page.locator("#method-source-rows")).toContainText("Municipalities · itemized budgets");
  await expect(page.locator("#method-source-rows")).toContainText("310 of 310 municipal profiles published on this site");
});

test("homepage compares all fifteen health-system topline metrics", async ({ page }) => {
  // Groups, metrics and coverage are measured from the artifact the module fetches
  // (homepage-health-performance.js -> country-health-performance.v2.json), so
  // the expectations follow the data instead of going stale with it.
  const health = await published(page, "country-health-performance");
  const healthCountries = Object.values(health.countries);
  const metricsByGroup = new Map();
  for (const country of healthCountries) {
    for (const [group, metrics] of Object.entries(country)) {
      if (!["spending", "workforce", "capacity", "utilisation", "outcomes"].includes(group)) continue;
      if (!metricsByGroup.has(group)) metricsByGroup.set(group, new Set());
      for (const key of Object.keys(metrics || {})) metricsByGroup.get(group).add(key);
    }
  }
  const totalMetrics = [...metricsByGroup.values()].reduce((sum, keys) => sum + keys.size, 0);
  expect(totalMetrics).toBe(15);

  await page.goto("/?lang=en", { waitUntil: "load" });
  const comparison = page.locator("#health-performance-compare");
  await expect(comparison).toBeVisible();
  await expect(comparison.locator(".health-compare-tabs button")).toHaveCount(metricsByGroup.size);
  // The 15 x N matrix table was retired in 630afd708b: each tab lists its group's
  // metrics as cards, so all fifteen are reached by walking the tabs.
  let cardsSeen = 0;
  for (const [group, keys] of metricsByGroup) {
    await comparison.locator(`[data-home-health-group="${group}"]`).click();
    await expect(comparison.locator(".health-compare-cards button")).toHaveCount(keys.size);
    cardsSeen += keys.size;
  }
  expect(cardsSeen).toBe(totalMetrics);
  // The ranking is capped at the Top 20 available values (630afd708b). Selecting the
  // outcomes tab resets the metric to the group's first entry, life expectancy.
  await comparison.locator('[data-home-health-group="outcomes"]').click();
  // The chosen country (Czechia at first) joins the list with its true rank when it is not in the Top 20.
  const lifeExpectancy = Object.entries(health.countries).map(([code, country]) => [code, country.outcomes?.life_expectancy_years?.value]).filter(([, value]) => Number.isFinite(value)).sort((a, b) => b[1] - a[1]);
  const czechRank = lifeExpectancy.findIndex(([code]) => code === "CZE") + 1;
  await expect(comparison.locator(".health-compare-rank-row")).toHaveCount(Math.min(20, lifeExpectancy.length) + (czechRank > 20 ? 1 : 0));
  await expect(comparison.locator(".health-compare-rank-row.selected")).toContainText(String(czechRank));
  await comparison.locator('[data-home-health-group="workforce"]').click();
  await expect(comparison.locator(".health-compare-cards button")).toHaveCount(metricsByGroup.get("workforce").size);
  // The anchor picker is a search input backed by a datalist (8cfb97958d); it accepts
  // a country name or ISO3 code and applies it on Enter.
  const anchor = comparison.locator("#home-health-anchor");
  await anchor.fill("DEU");
  await anchor.press("Enter");
  await expect(comparison.locator(".health-compare-rank-row.selected")).toContainText("Germany");
  await comparison.locator('[data-home-health-group="outcomes"]').click();
  await comparison.locator('[data-home-health-metric="suicide_rate_per_100k"]').click();
  await expect(comparison.locator("#home-health-metric")).toHaveValue("suicide_rate_per_100k");
  await expect(comparison).toContainText("Suicide mortality");
});

test("homepage overview scales with the current country coverage", async ({ page }) => {
  await page.goto("/?lang=en", { waitUntil: "load" });
  // The ranking opens with the 19 countries of the G20; the other groups stay one click away.
  await expect(page.locator('[data-hero-population="g20"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".hero-top-list .hero-bar")).toHaveCount(19);
  await expect(page.locator("#hero-chart-note")).toContainText("19 G20 member countries · consolidated general government");
  await page.locator('[data-hero-population="large"]').click();
  // The other lists are a Top 20 design constant (homepage-v2.js ranked.slice(0,20), 630afd708b).
  await expect(page.locator(".hero-top-list .hero-bar")).toHaveCount(20);
  await expect(page.locator("#country-count")).toHaveText(String(countryRegistry.countries.length));
  await expect(page.locator("#year-count")).toHaveText(String(benchmark.period.year_count));
  await expect(page.locator("#hero-chart-note")).toContainText("Top 20 · consolidated general government");
  // Native budget lines stay inside one country. The old 33.1% / 17-country median
  // ranked unlike accounting boundaries and is no longer the homepage contract.
  await expect(page.locator(".category-boundary")).toContainText("Czechia · 2026");
  await expect(page.locator(".category-boundary")).toContainText("Approved state-budget expenditure by chapter");
  await expect(page.locator(".category-summary article").nth(0).locator("strong")).toHaveText("Social protection · 43.5 %");
  await expect(page.locator(".category-summary article").nth(1).locator("strong")).toHaveText("0.4 %");
  await expect(page.locator(".category-ranking")).not.toContainText("Finland");
  await expect(page.locator(".category-ranking")).not.toContainText("United Kingdom");
  await expect(page.locator(".home-path-grid > a")).toHaveCount(4);
  await expect(page.locator(".home-path-grid")).toContainText("Who was paid");
  await expect(page.locator(".home-path-grid")).not.toContainText("Czech state budget");
});

test("about page and footer credit Hlidac statu in both languages", async ({ page }) => {
  await page.goto("/about.html?lang=cs", { waitUntil: "load" });
  await expect(page.locator(".maker-showcase")).toContainText("Hlidac statu, z.u.");
  await expect(page.locator(".maker-showcase")).toContainText("nezisková organizace");
  await expect(page.locator(".glorious-footer .footer-hlidac")).toHaveAttribute("aria-label", "Hlídač státu, z. ú.");
  await expect(page.locator(".glorious-footer .footer-links")).toContainText("O projektu");

  await page.locator('[data-lang="en"]').click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".maker-showcase")).toContainText("nonprofit organisation");
  await expect(page.locator(".glorious-footer .footer-links")).toContainText("About");
  await expect(page).toHaveURL(/about\.html\?lang=en/);
});

test("stored English never paints the Czech fallback", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("psd-lang", "en"));
  await page.route("**/data/countries/profiles/sovereign-benchmark-slim.v2.json", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    await route.continue();
  });

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  // The paint guard must resolve from the language state alone. It must not wait on the
  // benchmark fetch above, which is throttled here to stand in for a slow connection:
  // blocking on it used to leave English visitors on a blank page, then flash Czech.
  await expect(page.locator("body")).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-language-pending", /.+/);
  await expect(page.locator('[data-i18n="hero1"]')).toHaveText("Follow public money");
});

test("homepage defaults every independently rendered module to English", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('[data-lang="en"]')).toHaveClass(/active/);
  await expect(page.locator('[data-i18n="hero1"]')).toHaveText("Follow public money");
  await expect(page.locator("#category-comparison-root")).toContainText("Spending by category");
  await expect(page.locator("#category-comparison-root")).toContainText("Categories inside one national budget.");
  await expect(page.locator("#category-comparison-root")).toContainText("Country profile");
  await expect(page.locator(".category-ranking")).toContainText("Social protection");
  await expect(page.locator(".category-ranking")).not.toContainText("Finland");
  await expect(page.locator(".category-ranking")).not.toContainText("United Kingdom");
  await expect(page.locator("#category-comparison-root")).not.toContainText("Výdaje podle kategorií");
  await expect(page.locator("#hero-primary")).toContainText("Compare countries");
  await expect(page.locator("#hero-primary")).toHaveAttribute("href", /comparison\.html\?lang=en/);
  await page.locator("#home-search-input").fill("health");
  await expect(page.locator("#home-search-results")).toContainText("Health");
  await expect(page.locator("#homepage-health-performance-root")).toContainText("Health-system performance");
  await expect(page.locator(".glorious-footer .footer-hlidac img")).toHaveAttribute("alt", "Hlídač státu");

  await page.locator('[data-lang="cs"]').click();
  await expect(page.locator("#category-comparison-root")).toContainText("Výdaje podle kategorií");
  await expect(page.locator("#category-comparison-root")).toContainText("Kategorie uvnitř jednoho státního rozpočtu.");
  await expect(page.locator("#hero-primary")).toContainText("Český státní rozpočet");
  await expect(page.locator("#hero-primary")).toHaveAttribute("href", /cesky-rozpocet\.html\?lang=cs/);
  await expect(page.locator("[data-i18n='pathPaid']")).toHaveText("Kdo peníze dostal");
  await expect(page.locator("#homepage-health-performance-root")).toContainText("Výkon zdravotních systémů");

  await page.locator('[data-lang="en"]').click();
  await expect(page.locator("#category-comparison-root")).toContainText("Spending by category");
  await expect(page.locator("#homepage-health-performance-root")).toContainText("Health-system performance");
});

test("deep dives expose dedicated topic hierarchies for countries and capital cities", async ({ page }) => {
  await page.goto("/deep-dives/?lang=en", { waitUntil: "networkidle" });
  // The index is the published list of reports, and the header menu must offer the
  // same set: a report that reaches one surface but not the other is the failure
  // this guards. Both sides are derived, because the count has already moved twice
  // (9 cards, then 15). Not every directory is a card — a special such as the Plzen
  // contracts page is linked from a report rather than carded — so the directory
  // listing bounds the cards instead of having to equal them.
  // Education leads by design (validate-site.mjs).
  const deepDiveDirectories = (await readdir(new URL("../../deep-dives/", import.meta.url), { withFileTypes: true }))
    .filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  const topicOf = (links) => links.map((link) => new URL(link.href).pathname.replace(/^\/deep-dives\//, "").split("/")[0]);
  const cardTopics = await page.locator(".deep-card").evaluateAll(topicOf);
  expect(cardTopics.length).toBeGreaterThan(0);
  // Every card must resolve to a directory that exists, so a card cannot point at a
  // report that was renamed or removed.
  expect(cardTopics.filter((topic) => !deepDiveDirectories.includes(topic))).toEqual([]);
  await expect(page.locator(".deep-card.available")).toHaveCount(cardTopics.length);
  // Cards carry a source tag rather than a sequence number: the catalogue is
  // grouped, so a flat 01..N numbering no longer describes it and drifted between
  // the index and the menu when it did. Every card must still be attributed.
  const cardSources = await page.locator(".deep-card header > span").evaluateAll((spans) => spans.map((span) => span.textContent.trim()));
  expect(cardSources).toHaveLength(cardTopics.length);
  expect(cardSources.filter((source) => !source)).toEqual([]);
  // Five topics, in this order. The Czech reports sit inside their topic and are marked.
  await expect(page.locator(".deep-cluster-heading h3")).toHaveText([
    "Public services",
    "Budgets, taxes and government",
    "People and work",
    "Economy and industry",
    "Trade",
  ]);
  await expect(page.locator(".deep-card.available").first()).toContainText("Health");
  const czechTopics = await page.locator('.deep-card[data-report-country="CZE"]').evaluateAll(topicOf);
  expect(czechTopics).toEqual(["water-resilience", "budget-planner", "public-employment", "economic-flows"]);
  // The header menu and this index share the report registry.
  const reportsLink = page.locator('psd-site-header [data-global-nav="deep-dives"]');
  await expect(reportsLink.locator(".reports-menu-all")).toHaveAttribute("href", /deep-dives\/\?lang=en$/);
  await expect(reportsLink).toHaveClass(/active/);
  await page.goto("/deep-dives/capital-cities/?city=prague-cz&lang=en", { waitUntil: "load" });
  await expect(page.locator("h1")).toContainText("Prague hosts three times as many overnight guests per resident as Warsaw, with similar planned spending");
  await expect(page.locator("#capital-pressure-city")).toHaveValue("prague-cz");
  await expect(page.locator("#capital-ranking .cap-row")).toHaveCount(28);
  await expect(page.locator("#capital-ranking .is-selected")).toContainText("Prague");
});

// Each independently loaded report gets the standard test deadline and its own trace.
for (const [route, sourceSelector, nextValue] of [
  ["/deep-dives/health/?code=CZE&lang=en", "#deep-dive-country", "POL"],
  ["/deep-dives/ageing/?code=CZE&lang=en", "#deep-dive-country", "POL"],
  ["/deep-dives/revenue/?code=CZE&lang=en", "#deep-dive-country", "POL"],
  ["/deep-dives/capital-cities/?city=prague-cz&lang=en", "#capital-pressure-city", "warsaw-pl"],
  ["/deep-dives/state-owned-enterprises/?lang=en", "#soe-country", "SWE"],
]) {
  test(`${route} keeps its comparison selector in the sticky section rail`, async ({ page }) => {
    await page.goto(route, { waitUntil: "load" });
    const rail = page.locator(".deep-topic-rail.has-sticky-filter");
    const stickySelect = rail.locator(".deep-sticky-filter select");
    await expect(stickySelect.locator("option")).not.toHaveCount(0);

    // A report may show only its own picker until that one is scrolled away.
    // The bar sticks below the page header, which is taller than 130px once its menu wraps on a phone.
    const limit = Math.max(130, ((await page.locator("psd-site-header header").boundingBox())?.height ?? 0) + 2);
    await expect.poll(async () => {
      await page.evaluate(() => window.scrollTo(0, Math.max(700, document.body.scrollHeight * 0.45)));
      return (await rail.boundingBox())?.y;
    }).toBeLessThan(limit);
    await expect(stickySelect).toBeVisible();
    // Once stuck, the bar sits directly under the page header, on every screen size.
    await expect.poll(async () => {
      const headerBox = await page.locator("psd-site-header .site-header").boundingBox();
      return Math.abs((await rail.boundingBox()).y - headerBox.y - headerBox.height);
    }).toBeLessThanOrEqual(1);
    const selectBox = await stickySelect.boundingBox();
    expect(selectBox?.x).toBeGreaterThan((page.viewportSize()?.width ?? 0) * 0.45);

    await stickySelect.selectOption(nextValue);
    await expect(page.locator(sourceSelector)).toHaveValue(nextValue);
    await expect(stickySelect).toHaveValue(nextValue);
  });
}

test("ageing deep dive stays inside official projections and transparent arithmetic", async ({ page }) => {
  await page.goto("/deep-dives/ageing/?code=CZE&lang=en", { waitUntil: "load" });
  // Every country with a projection can be chosen, not only those with a pension profile.
  const projected = await page.evaluate(() => fetch("/data/countries/profiles/country-demography.v2.json").then(r => r.json()).then(d => Object.keys(d.countries).length));
  expect(projected).toBeGreaterThan(17);
  await expect(page.locator("#deep-dive-country option")).toHaveCount(projected);
  await expect(page.locator("#ageing-bill-root .aging-kpis article")).toHaveCount(4);
  await expect(page.locator(".aging-table tbody tr")).toHaveCount(projected);
  await expect(page.locator("#aging-calculator-results")).toContainText("This is not a forecast of employment, pensions, healthcare costs, taxes or public debt");
  await expect(page.locator("#aging-calculator-results")).toContainText("5,936,188");
  const finding = page.locator("#ageing-finding-root");
  await expect(finding.locator("h2")).toHaveText("In 2025, Czechia had 2.8 people of working age (20–64) for each person aged 65+. By 2045 it is projected to have 2.0.");
  await expect(finding.locator("[data-finding-why]")).toContainText("for every 100 people aged 20–64 there were 36 aged 65+ in 2025, and 50 are projected for 2045");
  await expect(page.locator(".aging-result")).toContainText("2.0 people aged 20–64 for each person aged 65+");
  await expect(page.locator('[data-chart-slug="ageing-old-age-ratio-countries"] [data-action="csv"]')).toBeVisible();
  await expect(page.locator('[data-chart-slug="ageing-population-by-age"] [data-action="csv"]')).toBeVisible();
  await expect(finding.locator(".aging-dot-grid").nth(1).locator("i")).toHaveCount(36);
  await expect(finding.locator("[data-finding-dots] i.more")).toHaveCount(14);
  await expect(page.locator(".aging-all")).not.toHaveAttribute("open", "");
  await expect(page.locator(".aging-source-card").first()).toContainText("Czech Statistical Office projection 2023–2100, middle variant");
  await page.locator("#aging-boundary").fill("70");
  await expect(page.locator("#aging-boundary-output")).toHaveText("70+");
  await expect(page.locator(".aging-result")).toContainText("aged 20–69 for each person aged 70+. Counting from 65, it would be 2.0.");
  // Both sliders share one year, and the link keeps it.
  await page.locator("#aging-year").fill("2035");
  await expect(page.locator("#aging-year-output")).toHaveText("2035");
  await expect(page.locator("#aging-finding-year")).toHaveValue("2035");
  await expect(finding.locator("h2")).toContainText("By 2035 it is projected to have 2.5.");
  await page.locator("#aging-year").dispatchEvent("change");
  await expect(page).toHaveURL(/year=2035/);
  await expect(page.locator("[data-comparison-year]")).toHaveText("2035");
  await page.locator("#deep-dive-country").selectOption("POL");
  await expect(page).toHaveURL(/code=POL/);
  await expect(page.locator("#deep-dive-country-name")).toHaveText("Poland");
  await expect(page.locator(".aging-source-card").first()).toContainText("EUROPOP2023 baseline scenario");
  await page.locator("#deep-dive-country").selectOption("KEN");
  await expect(page.locator("#deep-dive-country-name")).toHaveText("Kenya");
  await expect(page.locator("#projection .kicker").first()).toHaveText("UN projection");
  await expect(page.locator(".aging-source-card").first()).toContainText("UN World Population Prospects 2024, medium variant");
  await expect(page.locator(".aging-source-card a").last()).toHaveAttribute("href", /data\/countries\/profiles\/demography\/ken\.v2\.json$/);
});

test("international municipality directory filters by country, year and search", async ({ page }) => {
  await page.goto("/municipalities/?lang=en", { waitUntil: "load" });
  await expect(page.locator("#country-grid .municipal-country-card")).toHaveCount(27);
  await expect(page.locator("#country-filter + .custom-select-button")).toBeVisible();
  await expect(page.locator("#year-filter + .custom-select-button")).toBeVisible();
  await expect(page.locator("#type-filter + .custom-select-button")).toBeVisible();
  await expect(page.locator(".municipality-lang-switch button.active")).toHaveCSS("color", "rgb(250, 247, 239)");
  await expect(page.locator(".municipal-country-card footer").first()).toHaveCSS("margin-left", "0px");
  await expect(page.locator('.municipal-country-card[data-country="NOR"] footer a').first()).toHaveAttribute("href", /\/municipalities\/norway\/\?lang=en$/);
  await expect(page.locator('.municipal-country-card[data-country="DEU"] footer a').first()).toHaveAttribute("href", /\/municipalities\/germany\/\?lang=en$/);
  await expect(page.locator("#total-entities")).not.toHaveText("—");
  await expect(page.locator("#municipal-benchmark-content .benchmark-kpis article")).toHaveCount(4);
  await expect(page.locator("#municipal-benchmark-content .benchmark-row")).toHaveCount(27);
  await expect(page.locator("#municipal-benchmark-content .benchmark-method")).toContainText("OECD");
  await page.locator('[data-benchmark-metric="under_2000_pct"]').click();
  await expect(page.locator('[data-benchmark-metric="under_2000_pct"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#municipal-benchmark-content .benchmark-row").first()).toContainText("Czechia");
  await expect(page.locator("#municipal-benchmark-content .benchmark-row").first()).toContainText("88 %");
  await expect(page.locator("#type-filter option[value='all']")).toHaveText("Municipalities + capitals");
  await expect(page.locator("#municipality-grid .capital-card")).toHaveCount(27);
  await expect(page.locator("#about-project")).toContainText("Created by");
  await expect(page.locator("#about-project")).toContainText("Hlidac statu, z.u.");
  await expect(page.locator("#about-project")).toContainText("05965527");
  await page.locator("#country-filter").selectOption("DNK");
  await expect(page.locator("#directory-count")).toContainText("98 entities");
  await page.locator("#municipality-search").fill("Copenhagen");
  await expect(page.locator("#municipality-grid .municipality-card")).toHaveCount(1);
  await expect(page.locator("#municipality-grid")).toContainText("Copenhagen");
  await page.locator("#year-filter").selectOption("2024");
  await expect(page.locator("#directory-count")).toContainText("0 entities");
  await page.locator("#type-filter").selectOption("capital");
  await page.locator("#municipality-search").fill("");
  await expect(page.locator("#directory-count")).toContainText("27 entities");
  await expect(page.locator("#municipality-grid .capital-card")).toHaveCount(27);
});

test("every covered country homepage exists and the navigator connects them", async ({ page, request }) => {
  const countries = ["bolivia", "brazil", "chile", "colombia", "costa-rica", "czechia", "denmark", "el-salvador", "england", "finland", "france", "georgia", "germany", "guatemala", "italy", "japan", "mexico", "netherlands", "norway", "peru", "poland", "south-korea", "spain", "sweden", "ukraine"];
  for (const slug of countries) {
    const response = await request.get(`/municipalities/${slug}/?lang=en`);
    expect(response.ok(), `${slug} municipality homepage failed`).toBeTruthy();
  }
  await page.goto("/municipalities/denmark/?lang=en", { waitUntil: "load" });
  await expect(page.locator("#country-title")).toContainText("Budgets of Danish municipalities");
  await expect(page.locator(".dynamic-country-picker")).toContainText("Municipality country");
  await expect(page.locator(".country-picker-readout")).toContainText("Denmark");
  await expect(page.locator("#municipality-country-switch option")).toHaveCount(25);
  await expect(page.locator("#country-insight-grid article")).toHaveCount(4);
  await expect(page.locator("#country-directory-count")).toContainText("98 entities");
  await page.locator("#country-municipality-search").fill("Copenhagen");
  await expect(page.locator("#country-municipality-grid .municipality-card")).toHaveCount(1);
  await page.locator(".country-picker-readout").click();
  await expect(page.locator(".country-picker-search input")).toBeFocused();
  await page.locator(".country-picker-search input").fill("France");
  await expect(page.locator(".country-picker-options [data-country-picker-value]:visible")).toHaveCount(1);
  await expect(page.locator(".country-picker-popover output")).toHaveText("1 country");
  await page.locator('[data-country-picker-value="france"]').click();
  await expect(page).toHaveURL(/\/municipalities\/france\/\?lang=en/);
  await expect(page.locator("#country-title")).toContainText("French municipalities");
});

test("German municipality directory opens the Bayreuth detail profile", async ({ page }) => {
  await page.goto("/municipalities/germany/?lang=en", { waitUntil: "load" });
  await expect(page.locator("#country-title")).toContainText("Budgets of German municipalities");
  await page.locator("#country-municipality-search").fill("Bayreuth");
  const card = page.locator("#country-municipality-grid .municipality-card");
  await expect(card).toHaveCount(1);
  await expect(card).toContainText("Bayreuth");
  await expect(card.locator("footer a").last()).toHaveAttribute("href", /\/municipalities\/germany\/profile\/\?code=F09462000000000&lang=en$/);
  await card.locator("footer a").last().click();
  await expect(page).toHaveURL(/\/municipalities\/germany\/profile\/\?code=F09462000000000&lang=en$/);
  await expect(page.locator("h1")).toHaveText("Bayreuth");
  await expect(page.locator(".detail-kpis article")).toHaveCount(4);
  await expect(page.locator("#native-detail")).toContainText("National headline totals");
  await page.locator('button[data-lang="cs"]').first().click();
  await expect(page).toHaveURL(/code=F09462000000000.*lang=cs/);
  await expect(page.locator("#native-detail")).toContainText("Celostátní souhrnné hodnoty");
});

test("country profiles expose sortable ten-year health, social and transport comparisons", async ({ page }) => {
  const functionalCount = Object.keys((await published(page, "country-functional-budgets")).countries).length;
  await page.goto("/country.html?code=CZE&lang=en", { waitUntil: "networkidle" });
  for (const id of ["healthcare", "social-system"]) {
    const section=page.locator(`#${id}`);
    await expect(section.locator(".function-bar-column")).toHaveCount(10);
    await expect(section.locator("tbody tr")).toHaveCount(functionalCount);
    await expect(section.locator("tbody tr.selected")).toHaveCount(1);
    await expect(section.locator(".sortable-header-button")).toHaveCount(5);
  }
  const transport=page.locator("#transportation");
  await expect(transport.locator(".function-bar-column")).toHaveCount(10);
  await expect(transport.locator(".transport-network-year")).toHaveCount(10);
  await expect(transport.locator(".transport-kpis article")).toHaveCount(5);
  await expect(transport.locator("tbody tr")).toHaveCount(functionalCount);
  await expect(transport.locator(".sortable-header-button")).toHaveCount(7);
  await expect(transport.locator(".transport-contract")).toContainText("Absolute kilometres alone are not a quality ranking");
  await expect(transport).toContainText("1,486 km");
  await expect(page.locator("#healthcare-system")).toBeVisible();
  await expect(page.locator("#provider-network")).toBeVisible();
  await page.locator("#country-switch").selectOption("DEU");
  await expect(page.locator("#healthcare-system")).toBeVisible();
  await expect(page.locator("#country-function-health-title")).toHaveText("Health spending, 2015–2024");
  await expect(transport).toContainText("13,210 km");
});

test("public-entity profiles expose broad perimeters, economics and the full searchable registry", async ({ page }) => {
  await page.goto("/country.html?code=CHE&lang=en", { waitUntil: "networkidle" });
  // The register shard, and the heading it renders, load when the section nears the viewport.
  await page.locator("#public-entities").scrollIntoViewIfNeeded();
  await expect(page.locator("#country-public-entities-title")).toHaveText("The public-entity register");
  await expect(page.locator("#public-entities .pe-kpis")).toContainText("5,152");
  await expect(page.locator("#public-entities .pe-kpis")).toContainText("22");
  await expect(page.locator("#public-entities .pe-comparison tbody tr")).toHaveCount(10);
  await expect(page.locator("#public-entities .pe-aggregate-table tbody tr")).toHaveCount(6);
  await page.locator("[data-pe-search]").fill("Swisscom");
  await expect(page.locator("#public-entities .pe-directory tbody tr")).toHaveCount(1);
  await page.locator("#public-entities [data-record]").click();
  await expect(page.locator("#public-entities .pe-inspector")).toContainText("Swisscom");
  await expect(page.locator("#public-entities .pe-inspector")).toContainText("11036");
  await expect(page.locator("#public-entities .pe-inspector a")).toHaveAttribute("href", /efv\.admin\.ch/);
  await page.locator("#country-switch").selectOption("CZE");
  await expect(page.locator("#public-entities .pe-kpis")).toContainText("18,238");
  await expect(page.locator("#public-entities .pe-directory-meta")).toContainText("18,238 matching rows");
});

test("health deep dive keeps system profiles and the expanded spending comparison", async ({ page }) => {
  const functionalCount = Object.keys((await published(page, "country-functional-budgets")).countries).length;
  const performanceCount = Object.keys((await published(page, "country-health-performance")).countries).length;
  await page.goto("/deep-dives/health/?code=CZE&lang=en", { waitUntil: "load" });
  await expect(page.locator("#deep-dive-country option")).toHaveCount(performanceCount);
  await expect(page.locator("#country-function-health tbody tr")).toHaveCount(functionalCount);
  await expect(page.locator("#healthcare-system")).toBeVisible();
  await expect(page.locator("#hospital-benchmark")).toBeVisible();
  await expect(page.locator("#country-health-kpis article")).toHaveCount(4);
  await page.locator("[data-health-mode=provider]").click();
  await expect(page.locator(".country-health-flow-row")).toHaveCount(5);
  await page.locator("#deep-dive-country").selectOption("DEU");
  await expect(page.locator("#deep-dive-country-code")).toHaveText("DEU");
  await expect(page.locator("#country-health-architecture-copy")).toContainText("Statutory sickness funds");
  await expect(page.locator("#hospital-budget-unit")).toContainText("EUR");
});

test("country cash-in keeps municipal and company layers separate", async ({ page }) => {
  await page.goto("/country.html?code=CZE&lang=en", { waitUntil: "load" });
  await expect(page.locator("#cash-in .cash-consolidated")).toContainText("The only comparable total");
  await expect(page.locator("#cash-in .cash-layer-card")).toHaveCount(4);
  await expect(page.locator("#cash-in")).toContainText("534.1 bn CZK");
  await expect(page.locator("#cash-in")).toContainText("689.5 bn CZK");
  await expect(page.locator("#cash-in .cash-nonadd")).toContainText("Do not add these cards");
  await expect(page.locator("#cash-in tbody tr")).toHaveCount(20);
  await expect(page.locator("#cash-in .sortable-header-button")).toHaveCount(5);
  await page.locator("#country-switch").selectOption("DEU");
  await expect(page.locator("#cash-in .cash-layer-card")).toHaveCount(0);
  await expect(page.locator("#cash-in .cash-loaded-grid article")).toHaveCount(3);
  await expect(page.locator("#cash-in")).toContainText("Loaded national budget");
  await expect(page.locator("#cash-in")).toContainText("Official public-sector universe");
  await expect(page.locator("#cash-in .cash-detail-missing")).toHaveCount(0);
});

test("all countries use the Czech-style dashboard chapters and loaded-data sections", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile-chromium", "Ten-country data wiring is covered once on desktop; responsive rendering is covered by the route suite.");
  test.setTimeout(180_000);
  const countries = ["CZE", "DEU", "DNK", "FRA", "GBR", "POL", "SWE", "CHE", "UKR", "USA"];
  for (const lang of ["cs", "en"]) {
    for (const code of countries) {
      const failures = [];
      page.removeAllListeners("pageerror");
      page.removeAllListeners("console");
      page.on("pageerror", error => failures.push(error.message));
      page.on("console", message => { if (message.type() === "error") failures.push(message.text()); });
      await page.goto(`/country.html?code=${code}&lang=${lang}`, {waitUntil:"load"});
      await expect(page.locator("#country-dashboard-index > div > a")).toHaveCount(8);
      await expect(page.locator("#country-dashboard-index .country-national-budget-link")).toHaveCount(["CZE", "UKR"].includes(code) ? 0 : 1);
      await expect(page.locator(".country-context-rail a")).toHaveCount(9);
      await expect(page.locator("#budget-map .budget-map-row").first()).toBeVisible();
      // The register is fetched when its section approaches the viewport.
      await page.locator("#public-entities").scrollIntoViewIfNeeded();
      await expect(page.locator("#public-entities .pe-directory")).toBeVisible();
      await page.locator("#demography").scrollIntoViewIfNeeded();
      await expect(page.locator("#demography .demography-year")).toHaveCount(5);
      await expect(page.locator("#data-parity")).toBeVisible();
      const order = await page.locator("main > section").evaluateAll(sections => sections.map(section => section.id));
      expect(order.indexOf("data-parity"), `${code}/${lang}: methodology belongs after insight chapters`).toBeGreaterThan(order.indexOf("demography"));
      if (code === "CZE") await expect(page.locator("#cash-in .cash-layer-card")).toHaveCount(4);
      else await expect(page.locator("#cash-in .cash-loaded-grid article")).toHaveCount(3);
      expect(failures, `${code}/${lang}: runtime errors`).toEqual([]);
    }
  }
});

test("municipal directory explains the aggregate balance in both languages", async ({ page }) => {
  await page.goto("/cz/municipalities/?lang=cs", { waitUntil: "load" });
  const story = page.locator(".municipal-aggregate-story");
  await expect(story).toContainText("43,4 mld. Kč vytvořily přebytkové obce.");
  await expect(story.locator(".aggregate-cohort")).toHaveCount(3);
  await expect(story).toContainText("+14,9 mld. Kč");
  await expect(story.locator(".piggy-panel li")).toHaveCount(5);
  await expect(story).toContainText("16,9 mld. Kč");

  await page.goto("/cz/municipalities/?lang=en", { waitUntil: "load" });
  await expect(page.locator(".municipal-aggregate-story")).toContainText("CZK 43.4bn generated by surplus municipalities.");
  await expect(page.locator(".piggy-panel")).toContainText("The five largest deficits reduced the result by CZK 2bn.");
});

test("nationwide municipal explorer drives the aggregate story and directory year", async ({ page }) => {
  await page.goto("/cz/municipalities/?lang=cs&year=2010", { waitUntil: "load" });
  await expect(page.locator("#municipality-year")).toHaveValue("2010");
  await expect(page.locator("#municipality-year-coverage")).toContainText("6 245 obcí");
  await expect(page.locator("#nationwide-history-kpis")).toContainText("283,6 mld. Kč");
  await expect(page.locator("#nationwide-history-chart .history-line")).toHaveCount(3);
  await expect(page.locator("#spending-benchmark-summary")).toContainText("27 295 Kč / obyv.");
  await expect(page.locator("#spending-benchmark-chart article")).toHaveCount(8);
  await expect(page.locator("#municipality-count")).toContainText("6 245 s daty za 2010");
  await expect(page.locator("#municipality-grid .entity-card").first()).toContainText("2010 · IČO");

  await page.locator("#municipality-year").selectOption("2023");
  await expect(page).toHaveURL(/year=2023/);
  await expect(page.locator("#nationwide-history-kpis")).toContainText("+55,7 mld. Kč");
  await expect(page.locator("#municipality-directory-year")).toHaveText("2023");
  await expect(page.locator("#nationwide-history-table-body .selected-history-row th")).toHaveText("2023");

  await page.locator("#municipality-year").selectOption("2010");
  await page.locator("#municipality-query").fill("Poličná");
  await expect(page.locator("#municipality-count")).toContainText("0 s daty za 2010");
  await expect(page.locator("#municipality-grid .entity-card")).toContainText("—");

  await page.locator("#municipality-year").selectOption("2025");
  await page.locator("#municipality-query").fill("Abertamy");
  await expect(page.locator("#municipality-grid .entity-card")).toContainText("822 obyvatel");
  await expect(page.locator("#municipality-grid .entity-spending-benchmark")).toContainText("38 856 Kč / obyv.");
  await page.locator("#municipality-sort").selectOption("expense_per_capita");
  await expect(page.locator("#municipality-sort")).toHaveValue("expense_per_capita");
});

test("municipal profiles draw interactive history and preserve genuine coverage gaps", async ({ page }) => {
  await page.goto("/cz/municipalities/plzen/?lang=en", { waitUntil: "load" });
  await expect(page.locator("#profile-history-chart svg")).toBeVisible();
  await expect(page.locator("#profile-history-chart .psd-plot-line")).toHaveCount(2);
  await expect(page.locator("#profile-position-chart .psd-plot-line")).toHaveCount(1);
  await expect(page.locator(".profile-history-figure").first().locator(".profile-history-legend")).toContainText("Revenue");
  await expect(page.locator(".profile-history-figure").first().locator(".profile-history-legend")).toContainText("Expenditure");
  await expect(page.locator(".profile-position-figure .profile-history-legend")).toContainText("Cash balance");
  await page.locator("#profile-history-chart .psd-plot-hit").last().focus();
  await expect(page.locator("#profile-history-chart .psd-plot-tooltip")).toBeVisible();
  await expect(page.locator("#profile-history-chart .psd-plot-tooltip")).toContainText("2025");

  await page.goto("/cz/municipalities/abertamy/?lang=cs", { waitUntil: "load" });
  await expect(page.locator("#history-explorer .kicker")).toHaveText("Vývoj · 2010–2025");
  await expect(page.locator("#history-table-body tr")).toHaveCount(16);
  await expect(page.locator("#history-kpis")).toContainText("Součet výsledků za 16 let");
  await expect(page.locator('.source-list a[href^="/public-data/municipality-history?"]')).toBeVisible();

  await page.goto("/cz/municipalities/abertamy/?lang=en", { waitUntil: "load" });
  await expect(page.locator("#history-explorer .kicker")).toHaveText("Trend · 2010–2025");
  await expect(page.locator("#history-kpis")).toContainText("Sum of results over 16 years");

  await page.goto("/cz/municipalities/policna/?lang=cs", { waitUntil: "load" });
  await expect(page.locator("#history-table-body tr")).toHaveCount(13);
  await expect(page.locator("#history-kpis")).toContainText("Součet výsledků za 13 let");
  await expect(page.locator("#history-table-body")).not.toContainText("2010");
});

test("municipal history tables preserve source amounts and annual currency conversion", async ({ page }) => {
  // The history fan-out is not in the checkout; read it from the snapshot release the page uses.
  const history = await (await page.request.get("/data/municipal-history/00261173.json")).json();
  const fx = await readJson("data/municipal-fx-rates.v1.json");
  const latest = history.series.at(-1);
  const money = (value, currency) => new Intl.NumberFormat("en-GB", {style:"currency",currency,maximumFractionDigits:0}).format(value);
  await page.goto("/cz/municipalities/arnoltice/?lang=en", {waitUntil:"load"});
  await expect(page).toHaveTitle(/Arnoltice — Czechia municipal budget/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/cz\/municipalities\/arnoltice\/$/);
  expect(await page.locator('script[type="application/ld+json"]').textContent()).toContain('"inLanguage":"en"');
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "en_GB");
  await expect(page.locator('#history-table-body tr')).toHaveCount(history.series.length);
  await page.locator('[data-profile-currency="native"]').click();
  await expect(page.locator('#history-table-body tr').first()).toContainText(money(latest.revenue_actual, "CZK"));
  await page.locator('[data-profile-currency="EUR"]').click();
  const rateYear = Math.max(...Object.keys(fx.rates.CZE.years).map(Number).filter(year => year <= latest.year));
  const converted = latest.revenue_actual * fx.eur_per_usd[rateYear] / fx.rates.CZE.years[rateYear].local_per_usd;
  await expect(page.locator('#history-table-body tr').first()).toContainText(money(converted, "EUR"));
  await expect(page.locator('.profile-currency-converter')).toContainText(`ECB annual reference rate ${rateYear}`);
  await expect(page.locator('.profile-currency-converter a')).toHaveAttribute('href', fx.rates.CZE.years[rateYear].source_url);
  await expect(page.locator('#history-kpis')).not.toContainText("€0bn");
});

test("all representative page menus resolve and primary navigation routes correctly", async ({ page, request }) => {
  test.setTimeout(300_000);
  for (const route of routes.map(([, path]) => path)) {
    await page.goto(route, { waitUntil: "networkidle" });
    const hrefs = await page.locator("header a[href], header nav a[href], .detail-nav a[href], .breadcrumbs a[href]").evaluateAll((links) =>
      [...new Set(links.map((link) => link.href).filter((href) => href.startsWith(location.origin)))]
    );
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      const target = new URL(href); target.hash = "";
      if (target.pathname.startsWith("/countries/")) {
        const countrySlug = target.pathname.split("/").filter(Boolean).at(-1);
        expect(/^[a-z]{3}$/.test(countrySlug) || ["czechia","germany","denmark","finland","france","united-kingdom","poland","sweden","switzerland","ukraine","united-states","brazil","spain","japan","netherlands","norway","greece"].includes(countrySlug)).toBeTruthy();
        continue;
      }
      const response = await request.get(target.href);
      expect(response.ok(), `${route} menu target failed: ${target.href}`).toBeTruthy();
    }
  }

  await page.goto("/?lang=cs", { waitUntil: "networkidle" });
  const navItems = page.locator(".global-nav > *");
  await expect(navItems.nth(0)).toHaveAttribute("data-global-nav", "country");
  await expect(navItems.nth(1)).toHaveAttribute("data-global-nav", "cities");
  const municipalityMenu = page.locator(".municipality-menu");
  await municipalityMenu.locator("summary").click();
  await expect(municipalityMenu.locator(".country-menu-panel a")).toHaveCount(28);
  const municipalCardCountries = await page.locator("#country-cards .country-card-link").evaluateAll(cards=>cards.map(card=>new URL(card.href).pathname));
  const municipalMenuCountries = await municipalityMenu.locator(".country-groups a[data-country-code]").evaluateAll(links=>links.map(link=>link.dataset.countryCode));
  await page.goto("/municipalities/?lang=cs", { waitUntil:"load" });
  await expect(page.locator("#country-grid .municipal-country-card")).toHaveCount(27);
  const municipalCoverageCountries = await page.locator("#country-grid .municipal-country-card").evaluateAll((cards) => cards.map((card) => card.dataset.country));
  // The navigation groups the same coverage by continent in the active language.
  expect([...municipalMenuCountries].sort()).toEqual([...municipalCoverageCountries].sort());
  // Homepage cards: the twenty most populous profiles, then the "open all comparisons" card.
  expect(municipalCardCountries.filter((path) => path.startsWith("/countries/"))).toHaveLength(homepageCountryCodes.length);
  expect(municipalCardCountries.at(-1)).toBe("/comparison.html");
  await page.goto("/?lang=cs", { waitUntil:"networkidle" });
  await page.locator(".municipality-menu summary").click();
  await page.locator('.municipality-menu a[data-country-code="DEU"]').click();
  await expect(page).toHaveURL(/\/municipalities\/germany\/\?lang=cs/);
  await expect(page.locator("#country-title")).toContainText("Rozpočty německých obcí");
  await expect(page.locator("#country-directory-count")).toContainText("10 756 jednotek");
  await page.goto("/?lang=cs", { waitUntil:"networkidle" });
  await page.locator(".municipality-menu summary").click();
  await municipalityMenu.locator(".country-menu-head a").click();
  await expect(page).toHaveURL(/\/municipalities\/\?lang=cs/);
  await page.goto("/?lang=cs", { waitUntil: "networkidle" });
  const countryMenu = page.locator(".country-menu:not(.municipality-menu)");
  await countryMenu.locator("summary").click();
  await expect(countryMenu.locator(".country-groups a[data-country-code]")).toHaveCount(countryParity.countries.length);
  // Plus the "all profiles" head link and the CZ+ state-budget feature link.
  await expect(countryMenu.locator(".country-menu-panel a")).toHaveCount(countryParity.countries.length + 3);
  await expect(countryMenu.locator('a[href*="money-flow.html"]')).toHaveCount(1);
  const countrySearch = countryMenu.locator(".country-menu-search input");
  await expect(countrySearch).toHaveAttribute("placeholder", "Název země…");
  await countrySearch.fill("novy zeland");
  await expect(countryMenu.locator('.country-groups a[data-country-code]:visible')).toHaveCount(1);
  await expect(countryMenu.locator('a[data-country-code="NZL"]')).toBeVisible();
  await expect(countryMenu.locator(".country-menu-search output")).toHaveText("1 profil");
  await countrySearch.fill("");
  const chartCountries = await page.locator("#country-cards .country-card-link").evaluateAll(cards=>cards.map(card=>new URL(card.href).pathname));
  const menuCountries = await countryMenu.locator(".country-groups a[data-country-code]").evaluateAll(links=>links.map(link=>new URL(link.href).pathname));
  // The menu carries the full directory; every homepage profile card must be in it.
  expect(menuCountries).toHaveLength(countryParity.countries.length);
  const chartProfilePaths = chartCountries.filter((path) => path.startsWith("/countries/"));
  expect(chartProfilePaths).toHaveLength(homepageCountryCodes.length);
  expect(menuCountries).toEqual(expect.arrayContaining(chartProfilePaths));
  await countryMenu.locator('.country-menu-panel a[href="/countries/czechia?lang=cs"]').click();
  await expect(page).toHaveURL(/\/countries\/czechia\?lang=cs/);
});

test("every page family renders the same shared header component", async ({ page }) => {
  test.setTimeout(90_000);
  const representatives = [
    "/?lang=en",
    "/comparison.html?lang=en",
    "/methodology.html?lang=en",
    "/about.html?lang=en",
    "/country.html?code=CZE&lang=en",
    "/countries/japan/?lang=en",
    "/municipalities/?lang=en",
    "/deep-dives/transportation/?code=CZE&lang=en",
    "/cz/municipalities/praha/?lang=en",
    "/cz/kraje/praha/?lang=en",
    "/cz/mesta/?lang=en",
  ];
  const expectedItems = ["Country⌄", "Municipalities⌄", "Compare", "Map", "Reports⌄", "Stories", "Coverage", "About"];
  for (const route of representatives) {
    await page.goto(route, { waitUntil: "networkidle" });
    await expect(page.locator("psd-site-header")).toHaveCount(1);
    await expect(page.locator("psd-site-header > .site-header")).toHaveCount(1);
    await expect(page.locator("psd-site-header .global-nav")).toBeVisible();
    await expect(page.locator('link[data-psd-site-header]')).toHaveCount(1);
    const items = await page.locator(".global-nav > a, .global-nav > details > summary").allTextContents();
    expect(items.map((item) => item.replace(/\s+/g, ""))).toEqual(expectedItems.map((item) => item.replace(/\s+/g, "")));
  }
});

test("state-owned enterprise catalogue includes the Czech inventory and handles missing financials", async ({ page }) => {
  const dataset = JSON.parse(await readFile(new URL("../../data/state-owned-enterprises.v1.json", import.meta.url), "utf8"));
  const fixture=JSON.parse(await readFile(new URL("../fixtures/state-enterprise-published-contract.json",import.meta.url),"utf8"));
  const fields=Object.keys(fixture.records[0]);
  const shard={fields,dictionary_fields:[],dictionaries:{},records:fixture.records.map(row=>fields.map(key=>row[key]))};
  await page.route("**/data/public-entity-directory/CZE.v1.json",route=>route.fulfill({json:shard}));
  const {runInNewContext}=await import("node:vm");const modelContext={};
  runInNewContext(await readFile(new URL("../../lib/state-enterprise-model.js",import.meta.url),"utf8"),modelContext);
  const merged=modelContext.StateEnterpriseModel.merge(dataset,shard);
  const revenueRows = modelContext.StateEnterpriseModel.additive(merged.filter(row => row.source_revenue_m > 0));
  const total = revenueRows.reduce((sum,row)=>sum+row.source_revenue_m/dataset.fx.rates[row.currency]/1000,0);
  await page.goto("/deep-dives/state-owned-enterprises/?lang=en", { waitUntil: "load" });
  // First screen: the ten largest, with the reader's country pinned when it ranks lower.
  await expect(page.locator("#soe-lead-list li")).toHaveCount(10);
  await expect(page.locator("#soe-lead-list li").first()).toContainText("EDF Group");
  await expect(page.locator("#soe-lead-list li").first()).toContainText("118.7");
  await expect(page.locator("#soe-lead-own")).toContainText("ČEZ Group");
  // The state's accounts and ČEZ's own report differ; the page must say so beside the ranking.
  await expect(page.locator("#soe-lead-note")).toContainText("€13.7 bn");
  await expect(page.locator("#soe-lead-facts li")).toHaveCount(11);
  await page.locator("#soe-map-country").selectOption("CHE");
  await expect(page.locator("#soe-lead-own")).toContainText("SBB");
  await page.locator("#soe-map-country").selectOption("FRA");
  await expect(page.locator("#soe-lead-own")).toBeEmpty();
  await expect(page.locator("#soe-lead-list li.is-own")).toHaveCount(3);
  await page.locator("#soe-map-country").selectOption("all");
  // Countries are compared on the same basis: the three largest enterprises of each.
  const eur = row => row.source_revenue_m/dataset.fx.rates[row.currency]/1000;
  const sum = rows => rows.reduce((total,row)=>total+eur(row),0);
  const byCountry = new Map();
  for (const row of revenueRows.slice().sort((a,b)=>eur(b)-eur(a))) byCountry.set(row.country_code,[...(byCountry.get(row.country_code)||[]),row].slice(0,3));
  const compared = [...byCountry.values()].flat();
  await expect(page.locator("#soe-country-list > li")).toHaveCount(byCountry.size);
  await expect(page.locator("#soe-country-list > li").first()).toContainText("France");
  await expect(page.locator('#soe-country-list > li[data-code="CZE"] .soe-country-total')).toHaveText(sum(byCountry.get("CZE")).toFixed(1));
  await expect(page.locator('#soe-country-list > li[data-code="CZE"]')).toHaveClass(/is-own/);
  await expect(page.locator("#soe-map .map-company-link")).toHaveCount(compared.length);
  await expect(page.locator("#soe-map .map-group-frame")).toHaveCount(new Set(compared.map(row=>row.sector)).size);
  await expect(page.locator("#soe-map-total")).toHaveText(`€${sum(compared).toFixed(1)} bn`);
  await expect(page.locator("#soe-map-detail-name")).toHaveText("EDF Group");
  const weighted = compared.filter(row=>row.ownership_pct!==null);
  await page.locator('[data-map-value="weighted"]').click();
  await expect(page.locator("#soe-map-total")).toHaveText(`€${weighted.reduce((total,row)=>total+eur(row)*row.ownership_pct/100,0).toFixed(1)} bn`);
  await expect(page.locator("#soe-map .map-company-link")).toHaveCount(weighted.length);
  await page.locator('[data-map-value="revenue"]').click();
  await page.locator('[data-map-group="country"]').click();
  await expect(page.locator("#soe-map .map-group-frame")).toHaveCount(byCountry.size);
  // A chosen country is marked everywhere; the comparison itself stays complete.
  await page.locator("#soe-map-country").selectOption("SWE");
  await expect(page.locator("#soe-country")).toHaveValue("SWE");
  await expect(page.locator("#soe-map .map-company-link")).toHaveCount(compared.length);
  await expect(page.locator("#soe-map .map-company-link.is-own")).toHaveCount(3);
  await expect(page.locator("#soe-map-detail-name")).toHaveText("Vattenfall AB");
  await expect(page.locator("#soe-country-list > li.is-own")).toContainText("Sweden");
  await expect(page.locator("#soe-body tr")).toHaveCount(3);
  await expect(page.locator("#soe-body")).toContainText("Vattenfall");
  await expect(page.locator("#soe-body")).toContainText("PostNord");
  await page.locator("#soe-map-country").selectOption("all");
  await expect(page.locator("#soe-body tr")).toHaveCount(compared.length);
  await expect(page.locator("#soe-body tr").first()).toContainText("EDF Group");
  await expect(page.locator("#soe-body tr").first()).toContainText("€118.7 bn");
  await page.locator("#soe-scope").selectOption("revenue");
  await expect(page.locator("#soe-body tr")).toHaveCount(merged.filter(row=>row.source_revenue_m!==null).length);
  await page.locator("#soe-scope").selectOption("all");
  await expect(page.locator("#soe-body tr")).toHaveCount(merged.length);
  await page.locator("#soe-country").selectOption("CZE");
  await expect(page.locator("#soe-body tr")).toHaveCount(merged.filter(row=>row.country_code==="CZE").length);
  await expect(page.locator("#soe-body")).toContainText("Plzeňské městské dopravní podniky");
  await expect(page.locator("#soe-body")).toContainText("České dráhy");
  await expect(page.locator("#soe-body")).toContainText("Lesy České republiky");
  await expect(page.locator("#soe-body")).not.toContainText("_");
  const dpp=page.locator("#soe-body tr").filter({hasText:"Dopravní podnik hl. m. Prahy"});
  await expect(dpp.locator("[data-history-slot]")).toBeEmpty();
  await dpp.locator("summary").click();
  await expect(dpp).toContainText("2025 · Individual accounts");
  await expect(dpp).toContainText("2024 · Individual accounts");
  const missing = page.locator("#soe-body tr").filter({hasText:"CENDIS"});
  await expect(missing).toContainText("Not available");
  await expect(missing).not.toContainText("€0.0");
  await expect(missing.locator(".soe-rank")).toHaveText("–");
  await page.locator("#soe-reset").click();
  await expect(page.locator("#soe-body tr")).toHaveCount(compared.length);
  // Czech results stand apart from the ranking: ten rows first, then all, in the chosen order.
  await expect(page.locator("#soe-results-body tr")).toHaveCount(10);
  await expect(page.locator("#soe-results-body tr").first()).toContainText("19,685");
  await page.locator("#soe-results-sort").selectOption("worst");
  await expect(page.locator("#soe-results-body tr").first()).toContainText("Správa železnic");
  await page.locator("#soe-results-more").click();
  await expect(page.locator("#soe-results-body tr")).toHaveCount(38);
  // Search looks through every enterprise, whatever the "Show" filter says, and ignores accents.
  await page.locator("#soe-search").fill("ceske drahy");
  await expect(page.locator("#soe-body")).toContainText("České dráhy");
  await page.locator("#soe-search").fill("postal");
  await expect(page.locator("#soe-body")).toContainText("U.S. Postal Service");
  const download = page.waitForEvent("download");
  await page.locator("#soe-download").click();
  expect((await download).suggestedFilename()).toBe("state-owned-enterprises-2024.csv");
  await page.locator('[data-lang="cs"]').click();
  await expect(page).toHaveURL(/lang=cs/);
  // The Czech heading is authored in the page HTML and mirrored by the cs copy map in
  // state-owned-enterprises.js; reading it from the source keeps this assertion in
  // step with copy rewrites (the 2026-08-29 editorial pass left the old literal stale).
  const soeHtml = await readFile(new URL("../../deep-dives/state-owned-enterprises/index.html", import.meta.url), "utf8");
  const csCatalogueTitle = soeHtml.match(/<h2 data-copy="catalogueTitle">([^<]+)<\/h2>/)?.[1];
  expect(csCatalogueTitle).toBeTruthy();
  await expect(page.locator("#catalogue h2")).toHaveText(csCatalogueTitle);
});

test("cities use the functional unified menu on desktop and mobile", async ({ page }) => {
  await page.setViewportSize({ width:1280, height:600 });
  await page.goto("/cz/mesta/?lang=cs", { waitUntil: "networkidle" });
  const countryMenu = page.locator(".country-menu:not(.municipality-menu)");
  await countryMenu.locator("summary").click();
  await expect(countryMenu).toHaveAttribute("open", "");
  // One link per country in data/country-parity.v1.json, plus the two fixed links
  // global-nav.js always renders: the "all profiles" head link and the CZ+ feature.
  await expect(countryMenu.locator(".country-menu-panel a")).toHaveCount(countryParity.countries.length + 3);
  await expect(countryMenu.locator('a[href*="money-flow.html"]')).toHaveCount(1);
  const panelBox = await countryMenu.locator(".country-menu-panel").boundingBox();
  // ux-refinements.css widened this menu to a three-column min(780px, 92vw) panel.
  // What matters is that it still fits the viewport rather than any fixed width.
  expect(panelBox?.width).toBeLessThanOrEqual(1280);
  expect((panelBox?.x || 0) + (panelBox?.width || 0)).toBeLessThanOrEqual(1280);
  expect((panelBox?.y || 0) + (panelBox?.height || 0)).toBeLessThanOrEqual(600);
  const panelScroll = await countryMenu.locator(".country-menu-panel").evaluate((panel) => ({clientHeight:panel.clientHeight,scrollHeight:panel.scrollHeight,overflowY:getComputedStyle(panel).overflowY}));
  expect(panelScroll.overflowY).toBe("auto");
  expect(panelScroll.scrollHeight).toBeGreaterThan(panelScroll.clientHeight);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: "load" });
  await expect(page.locator(".global-nav")).toBeVisible();
  await expect(page.locator('[data-global-nav="cities"]')).toBeVisible();
  await page.locator(".site-header .brand").click();
  await expect(page).toHaveURL("http://127.0.0.1:4173/?lang=cs");
});
