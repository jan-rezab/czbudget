import { tradeExplorer } from '../fixtures/trade-explorer.mjs';
import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

import { catalog, profile, productPartners, services } from '../fixtures/trade-report.mjs';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/v1/trade/explorer?*', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ data: tradeExplorer }) }));
  await page.route("**/api/v1/trade/countries", (route) => route.fulfill({ contentType:"application/json", body:JSON.stringify(catalog) }));
  await page.route("**/api/v1/trade?country=*", (route) => route.fulfill({ contentType:"application/json", body:JSON.stringify(profile) }));
  await page.route("**/api/v1/trade/product-partners?country=*&product=*", (route) => route.fulfill({ contentType:"application/json", body:JSON.stringify(productPartners) }));
  await page.route("**/api/v1/trade/services?country=*", (route) => route.fulfill({ contentType:"application/json", body:JSON.stringify(services) }));
});

test("annual services use the shared accessible plot and preserve exact missing-year values", async ({ page }) => {
  await page.goto("/deep-dives/trade/?code=CZE&lang=en");
  await expect(page.locator("#trade-services-title")).toHaveText("Services have their own trade map");
  await expect(page.locator("#trade-services-chart.psd-shared-plot svg")).toHaveCount(1);
  await expect(page.locator("#trade-services-chart [data-point]")).toHaveCount(25);
  await page.locator("#trade-services-table-title").click();
  await expect(page.locator("#trade-services-table-body tr").first()).toContainText("125.125 USD");
  await expect(page.locator("#trade-services-table-body tr").nth(2)).toContainText("—");
  await expect(page.locator("#trade-services-categories")).toContainText("Transport");
  await expect(page.locator("#trade-services-partners")).toContainText("Germany");
  expect(await page.locator("#trade-services-categories").evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  await page.locator("#trade-services-flow [data-flow=import]").click();
  await expect(page.locator("#trade-services-categories")).toContainText("No reported observations");
});

test("trade deep dive exposes balance, chart state, and linked rankings", async ({ page }) => {
  await page.goto("/deep-dives/trade/?code=CZE&lang=en");
  await expect(page.locator("#trade-kpis")).toContainText("Deficit");
  await expect(page.locator('#explorer-plot svg')).toBeVisible();
  await expect(page.locator('#explorer-start')).toHaveValue('1997');
  await expect(page.locator('#trade-explore-link')).toHaveAttribute('href', '/explore/trade/?countries=CZE');
  await page.getByRole("button", { name:"Monthly" }).click();
  await expect(page).toHaveURL(/freq=M/);
  await expect(page.locator('#trade-annual-explorer')).toBeHidden();
  await expect(page.locator('#trade-chart path.series')).toHaveCount(2);
  await expect(page.locator("#trade-selected-period")).toContainText("2025–06");
  await page.locator("#trade-partners button").first().click();
  await expect(page.locator("#trade-detail")).toContainText("Germany");
  await expect(page.locator("#trade-detail")).toContainText("Opposite flow");
});

test("trade market map sizes, zooms, and drills from product to partner", async ({ page }) => {
  await page.goto("/deep-dives/trade/?code=CZE&lang=en");
  await expect(page.locator("#trade-matrix .trade-matrix-tile")).toHaveCount(6);
  await expect(page.locator('#trade-matrix [data-product="87"] b')).toHaveText("Vehicles");
  await expect(page.locator('#trade-matrix [data-product="87"] span')).toHaveText("HS 87");
  await page.locator('#trade-size-metric [data-size="export"]').click();
  await expect(page).toHaveURL(/size=export/);
  await page.getByRole("button", { name:"Open sector: Transport equipment" }).click();
  await expect(page).toHaveURL(/sector=transport/);
  await expect(page.locator('#trade-matrix [data-product="87"]')).toHaveCount(1);
  await page.locator('#trade-matrix [data-product="87"]').click();
  await expect(page.locator("#trade-market-drawer")).toContainText("Vehicles");
  await expect(page.locator("#trade-market-drawer")).toContainText("Germany");
  await page.locator('#trade-market-drawer [data-drawer-flow="import"]').click();
  await expect(page.locator("#trade-market-drawer")).toContainText("China");
  await page.locator("#trade-market-drawer [data-close]").click();
  await expect(page).not.toHaveURL(/product=87/);
});

test("country markets show destinations and origins with clickable bilateral detail", async ({ page }) => {
  await page.goto("/deep-dives/trade/?code=CZE&lang=en#routes");
  await expect(page.locator("#trade-export-routes .trade-route-tile")).toHaveCount(3);
  await expect(page.locator("#trade-import-routes .trade-route-tile")).toHaveCount(4);
  await expect(page.locator('#trade-export-routes [data-partner="USA"] b')).toHaveText("United States");
  await page.locator('#trade-export-routes [data-partner="DEU"]').click();
  await expect(page).toHaveURL(/partner=DEU/);
  await expect(page.locator("#trade-route-detail")).toContainText("Germany");
  await expect(page.locator("#trade-route-detail")).toContainText("Bilateral balance");
  await expect(page.locator("#trade-route-detail")).toContainText("Share of exports");
  await expect(page.locator("#trade-route-detail")).toContainText("Share of imports");
});

test("product intelligence switches business areas and EU aggregation without losing flow totals", async ({ page }) => {
  await page.goto("/deep-dives/product-markets/?lang=en#product-intelligence-view");
  await expect(page).toHaveTitle("Global product markets — Public Spending Data");
  // Cloud builds refresh this source; assert against that release's actual data.
  const source = JSON.parse(await readFile(new URL("../../data/trade/product-intelligence.v1.json", import.meta.url), "utf8"));
  const area = code => source.business_areas.find(row => row.code === code);
  const latest = code => [...area(code).periods].sort((a,b) => b.period.localeCompare(a.period))[0];
  const dollars = value => new Intl.NumberFormat("en", {style:"currency", currency:"USD", notation:"compact", maximumFractionDigits:1}).format(value);
  await expect(page.locator("#product-intelligence-kpis")).toContainText(dollars(latest("SMARTPHONES").primary_value_usd));
  await expect(page.locator("#product-flow svg")).toHaveCount(1);
  await expect(page.locator("#product-flow .flow-link")).toHaveCount(latest("SMARTPHONES").geographies.EU27_AGGREGATED.flows.length);
  await expect(page.locator("#product-markets")).toContainText("EU-27");
  await page.locator("#product-area").selectOption("PASSENGER_VEHICLES");
  await expect(page.locator("#product-intelligence-kpis")).toContainText(dollars(latest("PASSENGER_VEHICLES").primary_value_usd));
  await page.locator("#product-geography").selectOption("COUNTRY");
  await expect(page.locator("#product-origins .product-rank-row").first()).toContainText(latest("PASSENGER_VEHICLES").geographies.COUNTRY.origins[0].name);
  await expect(page).toHaveURL(/area=PASSENGER_VEHICLES/);
  await expect(page).toHaveURL(/geo=COUNTRY/);
  await expect(page.locator("#product-history .history-point")).toHaveCount(area("PASSENGER_VEHICLES").periods.length);
});

test("trade is registered in reports and the language switch translates the whole page", async ({ page }) => {
  await page.goto("/deep-dives/trade/?code=CZE&lang=cs");
  await expect(page).toHaveTitle("Zahraniční obchod — Public Spending Data");
  await expect(page.locator("#overview h1")).toContainText("Obchodní trh");
  await expect(page.locator('psd-site-header [data-global-nav="deep-dives"]')).toHaveClass(/active/);
  await page.locator('psd-site-header [data-lang="en"]').click();
  await expect(page).toHaveURL(/lang=en/);
  await expect(page).toHaveTitle("Foreign trade — Public Spending Data");
  await expect(page.locator("#overview h1")).toContainText("The trade market");
  await expect(page.locator("#matrix h2")).toHaveText("The goods market as a portfolio");
  await expect(page.locator("#routes h2")).toHaveText("Where exports go. Where imports come from.");
  await expect(page.locator("#method h2")).toHaveText("One balance, two valuation bases");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Imports, exports, the trade balance/);

  await page.goto("/deep-dives/?lang=en");
  await expect(page.locator("#trade")).toContainText("Foreign trade");
  await expect(page.locator("#product-markets")).toContainText("Global product markets");
});

test("product markets translate independently from the country trade report", async ({ page }) => {
  await page.goto("/deep-dives/product-markets/?lang=cs");
  await expect(page).toHaveTitle("Globální produktové trhy — Public Spending Data");
  await expect(page.locator("#overview h1")).toContainText("Sledujte produkt");
  await page.locator('psd-site-header [data-lang="en"]').click();
  await expect(page).toHaveURL(/lang=en/);
  await expect(page).toHaveTitle("Global product markets — Public Spending Data");
  await expect(page.locator("#overview h1")).toContainText("Follow a product");
  await expect(page.locator("#product-intelligence-view h2")).toHaveText("Who supplies. Who buys. Where the market is moving.");
  await expect(page.locator("#method h2")).toHaveText("Origin is not the same as manufacturer");
});

test("legacy country-report product links move to the standalone report and preserve filters", async ({ page }) => {
  await page.goto("/deep-dives/trade/?code=CZE&lang=en&area=SMARTPHONES&geo=COUNTRY&product_period=2025#product-intelligence");
  await expect(page).toHaveURL(/\/deep-dives\/product-markets\/\?lang=en&area=SMARTPHONES&geo=COUNTRY&product_period=2025#product-intelligence-view/);
  await expect(page.locator("#product-geography")).toHaveValue("COUNTRY");
});
