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
  await expect(page.locator("#trade-services-title")).toHaveText("Trade in services");
  await expect(page.locator("#trade-services-chart.psd-shared-plot svg")).toHaveCount(1);
  await expect(page.locator("#trade-services-chart [data-point]")).toHaveCount(25);
  await page.locator("#trade-services-table-title").click();
  await expect(page.locator("#trade-services-table-body tr").first()).toContainText("125.125 USD");
  await expect(page.locator("#trade-services-table-body tr").nth(2)).toContainText("—");
  await expect(page.locator("#trade-services-categories")).toContainText("Transport");
  await expect(page.locator("#trade-services-partners")).toContainText("Germany");
  await expect(page.locator("#trade-services-partners-title")).toHaveText(/^Largest partners: (exports|imports)$/);
  expect(await page.locator("#trade-services-categories").evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  await page.locator("#trade-services-flow [data-flow=import]").click();
  await expect(page.locator("#trade-services-categories")).toContainText("No reported observations");
});

test("services name source groups in every classification and explain the EU total", async ({ page }) => {
  const total = (year, flow, value_usd, classification) => ({ year, flow, value_usd, source_value_usd: String(value_usd), classification });
  const body = (country) => ({ data: { country, latest_year: 2022, available_years: [2009, 2010, 2022],
    totals: [total(2009, "export", 80, "EB02"), total(2010, "export", 90, "EB10"), total(2022, "export", 120, "EB10"), total(2022, "import", 100, "EB10")],
    categories: [{ year: 2022, flow: "export", code: "3", name: "3 Transport", value_usd: 40 }], partners: [] } });
  await page.route("**/api/v1/trade/services?country=*", (route) => route.fulfill({ contentType: "application/json", body: JSON.stringify(body(new URL(route.request().url()).searchParams.get("country"))) }));
  await page.goto("/deep-dives/trade/?code=CZE&lang=en");
  await expect(page.locator("#trade-services-categories")).toContainText("Transport");
  await expect(page.locator("#trade-services-categories")).not.toContainText("3 Transport");
  await expect(page.locator("#trade-services-coverage")).toContainText("grouped differently before 2010");
  await expect(page.locator("#trade-services-kpis > div")).toHaveCount(3);
  await expect(page.locator("#trade-services-scope")).toBeHidden();
  await page.locator("#trade-country").evaluate((select) => { select.add(new Option("European Union", "EUR")); select.value = "EUR"; select.dispatchEvent(new Event("change", { bubbles: true })); });
  await expect(page.locator("#trade-services-scope")).toContainText("trade between member states");
  await expect(page.locator("#trade-services-kpis > div")).toHaveCount(2);
  await expect(page.locator("#trade-services-headline")).toBeHidden();
});

test("the headline states the annual finding and stays on that year when the trend is monthly", async ({ page }) => {
  await page.goto("/deep-dives/trade/?code=CZE&lang=en");
  await expect(page.locator("#overview h1")).toHaveText("Czechia imported $25.0 more goods than it exported in 2025");
  await expect(page.locator("#trade-kpis .trade-total")).toHaveCount(3);
  await expect(page.locator("#trade-kpis")).toContainText("Deficit");
  await expect(page.locator("#trade-services-headline")).toHaveText(/services \+\$14\.4\./);
  await expect(page.locator("#trade-explore-link")).toHaveAttribute("href", /\/explore\/trade\/\?countries=CZE/);
  await expect(page.locator("#trade-trend-title")).toHaveText("Exports and imports, 1997–2025");
  await expect(page.locator("#trade-chart path.series")).toHaveCount(2);
  await page.getByRole("button", { name:"Monthly" }).click();
  await expect(page).toHaveURL(/freq=M/);
  await expect(page.locator("#trade-trend-title")).toHaveText("Exports and imports by month, May 2025–Jun 2025");
  await expect(page.locator("#trade-selected-period")).toContainText("Jun 2025");
  await page.locator("#trade-chart").press("ArrowLeft");
  await expect(page).toHaveURL(/period=202505/);
  await expect(page.locator("#overview h1")).toContainText("in 2025");
});

test("a beginner gets a plain reading and an economist the reporting facts", async ({ page }) => {
  await page.goto("/deep-dives/trade/?code=CZE&lang=en");
  await expect(page.locator("#trade-lead")).toContainText(/^For every \$100 of goods it imported, it exported \$\d+ worth\. A deficit is not automatically bad/);
  await page.locator("#trade-meaning summary").click();
  await expect(page.locator("#trade-meaning")).toContainText("It is not a loss, and not a debt in itself");
  await expect(page.locator(".trade-hero .trade-note")).toContainText("Goods only, without services. Current US dollars, not adjusted for inflation. Reported by the country itself.");
  await expect(page.locator("#trade-partners-finding")).toContainText("Largest surplus: United States (+$20.0). Largest deficit: China (min. −$22.0).");
  await expect(page.locator("#trade-trend-finding")).toHaveText(/^Years with a surplus: \d+ of \d+\.$/);
  await expect(page.locator("#mirror")).toContainText("country of origin");
  const download = page.waitForEvent("download");
  await page.locator('[data-csv="partner"]').click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("trade-CZE-2025-partners.csv");
  const csv = await readFile(await file.path(), "utf8");
  expect(csv).toContain("reporter,year,code,name,exports_usd,imports_usd,balance_usd,balance_at_least_usd,source");
  expect(csv).toMatch(/"CZE","2025","CHN","China","","\d+","","-22","UN Comtrade"/);
});

test("balance bars rank partners and goods and mark a one-direction balance as a minimum", async ({ page }) => {
  await page.goto("/deep-dives/trade/?code=CZE&lang=en");
  const partners = page.locator("#trade-balance-partners .trade-balance-row");
  await expect(partners.first()).toContainText("United States");
  await expect(partners.first()).toContainText("+$20.0");
  // China is only on the import list: its exports are below the smallest listed one (22).
  await expect(partners.last()).toContainText("China");
  await expect(partners.last()).toContainText("min. −$22.0");
  await expect(page.locator("#trade-minimum-note")).toBeVisible();
  await expect(page.locator("#trade-balance-products")).toContainText("Oil, gas and fuels");
  await partners.last().click();
  await expect(page).toHaveURL(/partner=CHN/);
  await expect(page.locator("#trade-market-drawer")).toContainText("Share of imports");
  await expect(page.locator("#trade-market-drawer")).toContainText("ISO code: CHN");
  await page.keyboard.press("Escape");
  await expect(page.locator("#trade-market-drawer")).toBeHidden();
  await expect(partners.last()).toBeFocused();
});

test("partner and goods tables sort by any column and open the detail", async ({ page }) => {
  await page.goto("/deep-dives/trade/?code=CZE&lang=en#routes");
  const rows = page.locator("#trade-partners tbody tr");
  await expect(rows).toHaveCount(5);
  await expect(rows.first()).toContainText("Germany");
  await page.locator('#trade-partners [data-sort="import"]').click();
  await expect(page.locator('#trade-partners th[aria-sort="descending"]')).toContainText("Imports");
  await expect(rows.nth(1)).toContainText("China");
  await expect(rows.nth(1)).toContainText("—");
  await page.locator('#trade-partners [data-sort="label"]').click();
  await expect(rows.first()).toContainText("China");
  await page.locator('#trade-products tr[data-code="87"]').click();
  await expect(page.locator("#trade-market-drawer")).toContainText("HS customs code: 87");
  await expect(page.locator("#trade-market-drawer")).toContainText("Germany");
  await page.locator('#trade-market-drawer [data-drawer-flow="import"]').click();
  await expect(page.locator("#trade-market-drawer")).toContainText("China");
  await page.locator("#trade-market-drawer [data-close]").click();
  await expect(page).not.toHaveURL(/product=87/);
});

test("goods map resizes, opens a group and never cuts a tile name", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/deep-dives/trade/?code=CZE&lang=en");
  await expect(page.locator("#matrix h2")).toHaveText("What Czechia trades");
  await expect(page.locator("#trade-matrix .trade-matrix-tile")).toHaveCount(5);
  // The sixth product is worth a thousandth of a dollar: no sliver on the map, but it is in the table.
  await expect(page.locator('#trade-matrix [data-product="93"]')).toHaveCount(0);
  await expect(page.locator('#trade-products tr[data-code="93"]')).toHaveCount(1);
  await expect(page.locator('#trade-matrix [data-product="87"] b')).toHaveText("Vehicles");
  await expect(page.locator('#trade-matrix [data-product="87"] strong')).toHaveText("$70.0");
  expect(await page.locator(".trade-matrix-tile").evaluateAll(tiles => tiles.filter(tile => tile.scrollWidth > tile.clientWidth + 1).length)).toBe(0);
  await page.locator('#trade-size-metric [data-size="export"]').click();
  await expect(page).toHaveURL(/size=export/);
  await page.getByRole("button", { name:"Open group: Transport equipment" }).click();
  await expect(page).toHaveURL(/sector=transport/);
  await expect(page.locator("#trade-matrix [data-product]")).toHaveCount(1);
});

test("a phone shows the goods groups without sideways overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/deep-dives/trade/?code=CZE&lang=cs");
  await expect(page.locator("#trade-matrix [data-sector]").first()).toBeVisible();
  await expect(page.locator("#trade-matrix [data-product]")).toHaveCount(0);
  expect(await page.locator("#trade-matrix, .trade-total, .trade-balance-row, .trade-table table").evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1 || node.getBoundingClientRect().right > innerWidth).map(node => `${node.className} ${node.textContent} ${node.scrollWidth}/${node.clientWidth}`))).toEqual([]);
});

test("a country without a published split still shows its totals", async ({ page }) => {
  await page.route("**/api/v1/trade?country=*", (route) => route.fulfill({ status: 404, contentType:"application/json", body: JSON.stringify({ error: { code: "trade_country_not_found" } }) }));
  await page.goto("/deep-dives/trade/?code=CZE&lang=en");
  await expect(page.locator("#overview h1")).toContainText("Czechia");
  await expect(page.locator("#overview h1")).toContainText("in 2025");
  await expect(page.locator("#trade-status")).toContainText("only total exports and imports are available here");
  await expect(page.locator("#trade-lead")).toBeVisible();
  await expect(page.locator("#trade-frequency")).toBeHidden();
  await expect(page.locator("#composition")).toBeHidden();
  await expect(page.locator("#trade-chart path.series")).toHaveCount(2);
});

test("a country without any figures is named and not blamed on the page", async ({ page }) => {
  await page.route("**/api/v1/trade?country=*", (route) => route.fulfill({ status: 404, contentType:"application/json", body: "{}" }));
  await page.route("**/api/v1/trade/explorer?*", (route) => route.fulfill({ status: 404, contentType:"application/json", body: "{}" }));
  await page.goto("/deep-dives/trade/?code=CZE&lang=en");
  await expect(page.locator("#overview h1")).toHaveText("Foreign trade in goods: Czechia");
  await expect(page.locator("#trade-status")).toContainText("Choose another country");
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
  await expect(page.locator("#product-markets")).toContainText("EU members in the data");
  await expect(page.locator("#product-flow-title")).toHaveText("Where smartphones from China go");
  await expect(page.locator("#product-flow .flow-link.leading")).toHaveCount(latest("SMARTPHONES").geographies.EU27_AGGREGATED.flows.filter(row => row.origin_code === "CHN").length);
  const phone = page.viewportSize().width < 851;
  await expect(page.locator("#product-flow")).toBeVisible({ visible:!phone });
  await expect(page.locator("#product-routes")).toBeVisible({ visible:phone });
  const overlaps = await page.locator("#product-flow .flow-label").evaluateAll(nodes => { const boxes = nodes.map(node => node.getBoundingClientRect()); return boxes.filter((a,i) => boxes.some((b,j) => j > i && a.width && a.left < b.right && b.left < a.right && a.top + 2 < b.bottom && b.top + 2 < a.bottom)).length; });
  expect(overlaps).toBe(0);
  await expect(page.locator(".product-share-row")).toHaveCount(source.business_areas.length);
  await expect(page.locator('.product-share-row[data-area="SMARTPHONES"]')).toHaveAttribute("aria-pressed", "true");
  const phones = latest("SMARTPHONES");
  const phoneShare = code => phones.geographies.EU27_AGGREGATED.flows.filter(row => row.origin_code === code).reduce((sum,row) => sum + row.primary_value_usd, 0) / phones.primary_value_usd;
  const share = value => new Intl.NumberFormat("en", {style:"percent", minimumFractionDigits:1, maximumFractionDigits:1}).format(value);
  await expect(page.locator('.product-share-row[data-area="SMARTPHONES"] > b').first()).toHaveText(share(phoneShare("CHN")));
  await expect(page.locator('.product-share-row[data-area="SMARTPHONES"] > b').last()).toHaveText(share(phoneShare("EU27")));
  await page.locator('.product-share-row[data-area="PASSENGER_VEHICLES"]').click();
  await expect(page.locator('.product-share-row[data-area="PASSENGER_VEHICLES"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('.product-share-row[data-area="PASSENGER_VEHICLES"]')).toBeFocused();
  await expect(page.locator("#product-selected-title")).toHaveText("Passenger cars");
  await expect(page.locator("#product-intelligence-kpis")).toContainText(dollars(latest("PASSENGER_VEHICLES").primary_value_usd));
  await page.locator("#product-geography").selectOption("COUNTRY");
  await expect(page.locator("#product-origins .product-rank-row").first()).toContainText(latest("PASSENGER_VEHICLES").geographies.COUNTRY.origins[0].name);
  await expect(page).toHaveURL(/area=PASSENGER_VEHICLES/);
  await expect(page).toHaveURL(/geo=COUNTRY/);
  const years = area("PASSENGER_VEHICLES").periods.length;
  await expect(page.locator("#history")).toBeVisible({ visible:years > 1 });
  await expect(page.locator("#product-history .history-point")).toHaveCount(years > 1 ? years : 0);
});

test("trade is registered in reports and the language switch translates the whole page", async ({ page }) => {
  await page.goto("/deep-dives/trade/?code=CZE&lang=cs");
  await expect(page).toHaveTitle("Zahraniční obchod — Public Spending Data");
  await expect(page.locator("#overview h1")).toHaveText("Česko: dovoz zboží v roce 2025 převýšil vývoz o 25,0 USD");
  await expect(page.locator("#trade-partners")).toContainText("Německo");
  await expect(page.locator("#trade-products")).toContainText("Léčiva");
  await expect(page.locator("#trade-services-categories")).toContainText("Doprava");
  await expect(page.locator("#trade-services-api")).toHaveAttribute("href", /country=CZE/);
  await expect(page.locator('psd-site-header [data-global-nav="deep-dives"]')).toHaveClass(/active/);
  await page.locator('psd-site-header [data-lang="en"]').click();
  await expect(page).toHaveURL(/lang=en/);
  await expect(page).toHaveTitle("Foreign trade — Public Spending Data");
  await expect(page.locator("#overview h1")).toContainText("Czechia imported");
  await expect(page.locator("#composition h2")).toHaveText("Partners and goods");
  await expect(page.locator("#method h2")).toHaveText("How the balance is calculated");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Imports, exports, the trade balance/);

  await page.goto("/deep-dives/?lang=en");
  await expect(page.locator("#trade")).toContainText("Foreign trade");
  await expect(page.locator("#product-markets")).toContainText("Global product markets");
});

test("product markets translate independently from the country trade report", async ({ page }) => {
  await page.goto("/deep-dives/product-markets/?lang=cs");
  await expect(page).toHaveTitle("Globální produktové trhy — Public Spending Data");
  await expect(page.locator("#overview h1")).toHaveText("Čína vede v telefonech a bateriích, Tchaj-\u2060wan v čipech, Evropa v autech a lécích");
  await page.locator('psd-site-header [data-lang="en"]').click();
  await expect(page).toHaveURL(/lang=en/);
  await expect(page).toHaveTitle("Global product markets — Public Spending Data");
  await expect(page.locator("#overview h1")).toHaveText("China leads in phones and batteries, Taiwan in chips, Europe in cars and medicines");
  await expect(page.locator("#product-intelligence-view h2")).toHaveText("Smartphones");
  await expect(page.locator("#method h2")).toHaveText("Origin is not the same as manufacturer");
});

test("product headline falls back to a neutral title when the data no longer supports it", async ({ page }) => {
  const source = JSON.parse(await readFile(new URL("../../data/trade/product-intelligence.v1.json", import.meta.url), "utf8"));
  for (const period of source.business_areas.find(row => row.code === "SMARTPHONES").periods)
    for (const flow of period.geographies.EU27_AGGREGATED.flows) if (flow.origin_code === "CHN") flow.primary_value_usd = 1;
  await page.route("**/data/trade/product-intelligence.v1.json*", route => route.fulfill({ contentType:"application/json", body:JSON.stringify(source) }));
  await page.goto("/deep-dives/product-markets/?lang=en");
  await expect(page.locator("#overview h1")).toHaveText("Where five traded products come from");
});

const chipsPeriod = source => source.business_areas.find(row => row.code === "INTEGRATED_CIRCUITS").periods.find(row => row.period === "2025");
const hasTaiwan = source => chipsPeriod(source).geographies.COUNTRY.origins.some(row => ["S19","TWN"].includes(row.code));

test("chips add Taiwan with a visible mark, a source and matching totals", async ({ page }) => {
  const source = JSON.parse(await readFile(new URL("../../data/trade/product-intelligence.v1.json", import.meta.url), "utf8"));
  test.skip(hasTaiwan(source), "The data release carries Taiwan itself");
  const release = chipsPeriod(source).primary_value_usd;
  for (const geo of ["EU27_AGGREGATED","COUNTRY"]) {
    await page.goto(`/deep-dives/product-markets/?lang=en&area=INTEGRATED_CIRCUITS&geo=${geo}`);
    await expect(page.locator("#product-origins .product-rank-row").first()).toContainText("Taiwan*");
    await expect(page.locator("#product-flow-title")).toHaveText("Where chips from Taiwan go");
    await expect(page.locator("#product-taiwan-notice")).toBeVisible();
    await expect(page.locator('#product-taiwan a[href*="partnerCode=490"]')).toHaveCount(1);
    const csv = decodeURIComponent((await page.locator("#product-route-csv").getAttribute("href")).split(",").slice(1).join(","));
    const rows = csv.trim().split("\r\n").slice(1, -1).map(line => line.slice(1, -1).split('","'));
    const total = rows.reduce((sum,row) => sum + Number(row[4]), 0);
    const taiwan = rows.filter(row => row[0] === "Taiwan*").reduce((sum,row) => sum + Number(row[4]), 0);
    expect(Math.abs(taiwan - 125376321987)).toBeLessThan(20);
    expect(Math.abs(total - taiwan - release)).toBeLessThan(100);
  }
  await page.goto("/deep-dives/product-markets/?lang=en&area=SMARTPHONES");
  await expect(page.locator("#product-origins .product-rank-row").first()).toContainText("China");
  await expect(page.locator("#product-taiwan-notice")).toBeHidden();
});

test("the added Taiwan figures step aside once the data release names it", async ({ page }) => {
  const source = JSON.parse(await readFile(new URL("../../data/trade/product-intelligence.v1.json", import.meta.url), "utf8"));
  if (!hasTaiwan(source)) for (const view of Object.values(chipsPeriod(source).geographies)) {
    view.origins.unshift({ code:"S19", name:"Other Asia, nes", primary_value_usd:9e11, observed_value_share:.8 });
    view.flows.unshift({ origin_code:"S19", origin_name:"Other Asia, nes", market_code:"SGP", market_name:"Singapore", primary_value_usd:9e11 });
  }
  await page.route("**/data/trade/product-intelligence.v1.json*", route => route.fulfill({ contentType:"application/json", body:JSON.stringify(source) }));
  await page.goto("/deep-dives/product-markets/?lang=en&area=INTEGRATED_CIRCUITS");
  await expect(page.locator("#overview h1")).toContainText("Taiwan in chips");
  await expect(page.locator("#product-origins .product-rank-row").first()).toContainText("Taiwan");
  await expect(page.locator("#product-intelligence")).not.toContainText("Taiwan*");
  await expect(page.locator("#product-taiwan-notice")).toBeHidden();
});

test("legacy country-report product links move to the standalone report and preserve filters", async ({ page }) => {
  await page.goto("/deep-dives/trade/?code=CZE&lang=en&area=SMARTPHONES&geo=COUNTRY&product_period=2025#product-intelligence");
  await expect(page).toHaveURL(/\/deep-dives\/product-markets\/\?lang=en&area=SMARTPHONES&geo=COUNTRY&product_period=2025#product-intelligence-view/);
  await expect(page.locator("#product-geography")).toHaveValue("COUNTRY");
});
