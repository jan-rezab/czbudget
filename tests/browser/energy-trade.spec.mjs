import { test, expect } from "@playwright/test";

const periods = {
  data: {
    schema_version: "energy-trade-periods.v1",
    products: [
      { id: "petroleum", code: "270900", name: "Crude petroleum", periods: [
        { frequency: "A", period: "2024", period_start: "2024-01-01", reporting_markets: 3, reported_origins: 3, observed_value_usd: 240, retrieved_at: "2026-09-20" },
        { frequency: "A", period: "2025", period_start: "2025-01-01", reporting_markets: 2, reported_origins: 3, observed_value_usd: 180, retrieved_at: "2026-09-20" },
        { frequency: "M", period: "202601", period_start: "2026-01-01", reporting_markets: 3, reported_origins: 3, observed_value_usd: 24, retrieved_at: "2026-09-20" },
        { frequency: "M", period: "202602", period_start: "2026-02-01", reporting_markets: 1, reported_origins: 1, observed_value_usd: 4, retrieved_at: "2026-09-20" },
        { frequency: "M", period: "202603", period_start: "2026-03-01", reporting_markets: 1, reported_origins: 1, observed_value_usd: 5, retrieved_at: "2026-09-20" },
      ] },
      { id: "lng", code: "271111", name: "Liquefied natural gas", periods: [
        { frequency: "A", period: "2025", period_start: "2025-01-01", reporting_markets: 2, reported_origins: 2, observed_value_usd: 90, retrieved_at: "2026-09-20" },
        { frequency: "M", period: "202601", period_start: "2026-01-01", reporting_markets: 2, reported_origins: 2, observed_value_usd: 9, retrieved_at: "2026-09-20" },
      ] },
      { id: "gas", code: "271121", name: "Natural gas in gaseous state", periods: [{ frequency: "A", period: "2025", period_start: "2025-01-01", reporting_markets: 2, reported_origins: 2, observed_value_usd: 80, retrieved_at: "2026-09-20" }] },
    ],
  },
};

function flows(url) {
  const product = url.searchParams.get("product") || "petroleum", period = url.searchParams.get("period") || "2025", frequency = url.searchParams.get("frequency") || "A";
  const code = product === "lng" ? "271111" : product === "gas" ? "271121" : "270900";
  const routes = [
    { origin: { code: "NOR", iso2: "NO", name: "Norway" }, market: { code: "DEU", iso2: "DE", name: "Germany" }, value_usd: 100, net_weight_kg: 50e9, net_weight_is_estimated: false },
    { origin: { code: "USA", iso2: "US", name: "United States" }, market: { code: "DEU", iso2: "DE", name: "Germany" }, value_usd: 50, net_weight_kg: 20e9, net_weight_is_estimated: true },
    { origin: { code: "NOR", iso2: "NO", name: "Norway" }, market: { code: "CZE", iso2: "CZ", name: "Czechia" }, value_usd: 30, net_weight_kg: 10e9, net_weight_is_estimated: false },
  ];
  return { data: { schema_version: "energy-trade-flows.v1", product: { id: product, code, name: product }, frequency, period, routes, totals: { observed_value_usd: 180, reporting_markets: 2, reported_origins: 2 }, source: { retrieved_at: "1.7898624E9" } } };
}

test.beforeEach(async ({ page }) => {
  await page.route("**/api/v1/trade/energy/periods", (route) => route.fulfill({ contentType: "application/json", body: JSON.stringify(periods) }));
  await page.route("**/api/v1/trade/energy/flows?*", (route) => route.fulfill({ contentType: "application/json", body: JSON.stringify(flows(new URL(route.request().url()))) }));
});

test("energy map defaults to petroleum and filters annual, monthly and country routes", async ({ page }) => {
  await page.goto("/deep-dives/energy-trade/?lang=en");
  await expect(page).toHaveTitle("World oil and gas trade — Public Spending Data");
  await expect(page.locator('[data-product="petroleum"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#energy-map [data-edge]")).toHaveCount(3);
  await expect(page.locator("#energy-status")).toContainText("Crude oil");
  await page.locator("#energy-country").selectOption("NOR");
  await expect(page.locator("#energy-map [data-edge]")).toHaveCount(2);
  await page.locator('[data-product="lng"]').click();
  await expect(page).toHaveURL(/product=lng/);
  await expect(page.locator('[data-product="lng"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#energy-country")).toHaveValue("NOR");
  await page.locator("#energy-frequency").selectOption("M");
  await expect(page.locator("#energy-period")).toHaveValue("202601");
  await expect(page).toHaveURL(/frequency=M/);
  await expect(page.locator("#energy-country")).toHaveValue("NOR");
  await expect(page.locator("#energy-vintage")).toHaveText("Retrieved 2026-09-20");
  await page.reload();
  await expect(page.locator("#energy-country")).toHaveValue("NOR");
  await page.goto("/deep-dives/energy-trade/?lang=en");
  await expect(page.locator("#energy-country")).toHaveValue("NOR");
  await page.goto("/deep-dives/energy-trade/?lang=en&country=USA");
  await expect(page.locator("#energy-country")).toHaveValue("USA");
  await page.locator("#energy-reset").click();
  await page.goto("/deep-dives/energy-trade/?lang=en");
  await expect(page.locator("#energy-country")).toHaveValue("ALL");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test("the opening answer names the leading suppliers and matches the square", async ({ page }) => {
  await page.goto("/deep-dives/energy-trade/?lang=en");
  await expect(page.locator("h1")).toHaveText("Two countries supply 100% of the world’s imported crude oil");
  await expect(page.locator("#energy-leaders li")).toHaveText([/Norway\s*72\.2%/, /United States\s*27\.8%/]);
  await expect(page.locator("#energy-square i")).toHaveCount(100);
  await expect(page.locator("#energy-square i.full")).toHaveCount(100);
  await page.locator("#energy-country").selectOption("DEU");
  await expect(page.locator("#energy-country-answer")).toContainText("Germany’s largest supplier is Norway (66.7%).");
  await page.locator("#energy-period").selectOption("2024");
  await expect(page.locator("h1")).toHaveText("Two countries supplied 100% of the world’s imported crude oil in 2024");
  await page.locator('[data-lang="cs"]').click();
  await expect(page.locator("h1")).toHaveText(/Dvě země dodaly 100\s%/);
  await expect(page.locator("#energy-country-answer")).toContainText("Německo: největším dodavatelem je Norsko");
});

test("imports without a country of origin are disclosed, kept out of the headline and off the map", async ({ page }) => {
  await page.route("**/api/v1/trade/energy/flows?*", route => {
    const response = flows(new URL(route.request().url()));
    response.data.routes.push({ origin: { code: "_X ", iso2: null, name: "Areas, nes" }, market: { code: "DEU", iso2: "DE", name: "Germany" }, value_usd: 180, net_weight_kg: 60e9, net_weight_is_estimated: false });
    return route.fulfill({ contentType: "application/json", body: JSON.stringify(response) });
  });
  await page.goto("/deep-dives/energy-trade/?lang=en");
  await expect(page.locator("h1")).toHaveText("Two countries supply half of the world’s imported crude oil");
  await expect(page.locator("#energy-leaders")).toContainText(/Origin not stated\s*50\.0%/);
  await expect(page.locator("#energy-map-detail")).toContainText("US$180 (50.0%) with no stated origin");
  await expect(page.locator("#energy-map [data-edge]")).toHaveCount(3);
  await expect(page.locator("#energy-country")).not.toContainText("Origin not stated");
  await expect(page.locator("main")).not.toContainText("Areas, nes");
});

test("a month without its largest buyers carries a warning", async ({ page }) => {
  await page.route("**/api/v1/trade/energy/flows?*", route => {
    const url = new URL(route.request().url()), response = flows(url);
    if (url.searchParams.get("frequency") === "M") response.data.routes = response.data.routes.filter(row => row.market.code !== "DEU");
    return route.fulfill({ contentType: "application/json", body: JSON.stringify(response) });
  });
  await page.goto("/deep-dives/energy-trade/?lang=en");
  await expect(page.locator("#rankings .energy-gap")).toBeHidden();
  await page.locator("#energy-frequency").selectOption("M");
  await expect(page.locator("#rankings .energy-gap")).toContainText("Germany. They made up 83% of reported imports in 2025");
});

test("a phone gets the numbered routes instead of the map and nothing overflows", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/deep-dives/energy-trade/?lang=en");
  await expect(page.locator("#energy-top-routes li")).toHaveCount(3);
  await expect(page.locator("#energy-top-routes li").first()).toContainText("Norway → Germany");
  await expect(page.locator("#energy-map")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test("supplier history shows shares on hover, reporting counts below, and selects a year", async ({ page }) => {
  await page.goto("/deep-dives/energy-trade/?lang=en");
  await page.locator("#history").scrollIntoViewIfNeeded();
  const chart=page.locator("#energy-history-chart");
  await expect(chart).toHaveAttribute("data-chart-component","line");
  await expect(page.locator("#energy-history-note")).toContainText("2024: 3, 2025: 2");
  await chart.locator("[data-point]").first().hover();
  await expect(chart.locator(".psd-plot-tooltip")).toContainText("72.2%");
  await chart.locator("[data-point]").first().click();
  await expect(page.locator("#energy-period")).toHaveValue("2024");
  await expect(page.locator("#energy-map svg")).toHaveAttribute("aria-label",/2024/);
});

test("an unavailable monthly gas series clears the previous product without a failing query", async ({ page }) => {
  const invalidRequests = [];
  page.on("request", request => { if (request.url().includes("period=null")) invalidRequests.push(request.url()); });
  await page.goto("/deep-dives/energy-trade/?lang=en");
  await expect(page.locator("#energy-map [data-edge]")).toHaveCount(3);
  await page.locator("#energy-country").selectOption("NOR");
  await page.locator('[data-product="gas"]').click();
  await expect(page.locator("#energy-status")).toContainText("Natural gas");
  await page.locator("#energy-frequency").selectOption("M");
  await expect(page.locator("#energy-status")).toContainText("No data is published yet");
  await expect(page.locator("#energy-routes")).toBeEmpty();
  await expect(page.locator("#energy-leaders")).toBeEmpty();
  await expect(page.locator("#energy-square")).toBeEmpty();
  await expect(page.locator("#energy-country")).toHaveValue("NOR");
  await page.locator("#energy-reset").click();
  await expect(page.locator("#energy-country")).toHaveValue("ALL");
  await expect(page).not.toHaveURL(/country=/);
  expect(invalidRequests).toEqual([]);
});

test("yearly playback restarts at the beginning, keeps the country and stops at the end", async ({ page }) => {
  await page.clock.install();
  await page.goto("/deep-dives/energy-trade/?lang=en&country=NOR");
  await expect(page.locator("#energy-map [data-edge]")).toHaveCount(2);
  await page.locator("#energy-play").click();
  await expect(page.locator("#energy-period")).toHaveValue("2024");
  await expect(page.getByRole("button", { name: "Period", exact: true })).toContainText("2024");
  await expect(page.locator("#energy-map")).toHaveAttribute("aria-busy", "false");
  await expect(page.locator("#energy-play")).toHaveText("Ⅱ Pause");
  await page.clock.runFor(1500);
  await expect(page.locator("#energy-period")).toHaveValue("2025");
  await expect(page.getByRole("button", { name: "Period", exact: true })).toContainText("2025");
  await expect(page.locator("#energy-play")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#energy-country")).toHaveValue("NOR");
  await expect(page.locator("#energy-map [data-edge]")).toHaveCount(2);
  await page.getByRole("button", { name: "Previous period", exact: true }).click();
  await expect(page.locator("#energy-period")).toHaveValue("2024");
  await expect(page.locator("#energy-map")).toHaveAttribute("aria-busy", "false");
  await page.getByRole("button", { name: "Next period", exact: true }).click();
  await expect(page.locator("#energy-period")).toHaveValue("2025");
});

test("monthly playback can pause and scrub without discarding a country missing from a frame", async ({ page }) => {
  await page.clock.install();
  await page.route("**/api/v1/trade/energy/flows?*", route => {
    const url = new URL(route.request().url());
    const response = flows(url);
    if (url.searchParams.get("period") === "202602") response.data.routes = response.data.routes.filter(row => row.market.code !== "CZE");
    return route.fulfill({ contentType: "application/json", body: JSON.stringify(response) });
  });
  await page.goto("/deep-dives/energy-trade/?lang=en&frequency=M&period=202601&country=CZE");
  await expect(page.locator("#energy-map [data-edge]")).toHaveCount(1);
  await page.locator("#energy-play").click();
  await page.clock.runFor(1500);
  await expect(page.locator("#energy-status")).toContainText("no reported routes");
  await expect(page.locator("#energy-country")).toHaveValue("CZE");
  await expect(page.locator("#energy-country-answer")).toHaveText("Czechia: no reported routes for this period.");
  await page.locator("#energy-play").click();
  await page.clock.runFor(5000);
  await expect(page.locator("#energy-period")).toHaveValue("202602");
  await page.locator("#energy-play").click();
  await page.clock.runFor(1500);
  await expect(page.locator("#energy-period")).toHaveValue("202603");
  await expect(page.locator("#energy-map [data-edge]")).toHaveCount(1);
  await expect(page.locator("#energy-play")).toHaveAttribute("aria-pressed", "false");
  await page.locator("#energy-timeline").focus();
  await page.keyboard.press("Home");
  await expect(page.locator("#energy-period")).toHaveValue("202601");
  await expect(page).toHaveURL(/country=CZE/);
  await expect(page.locator("#energy-map")).toHaveAttribute("aria-busy", "false");
  await page.locator("#energy-frequency").selectOption("A");
  await expect(page.locator("#energy-country")).toHaveValue("CZE");
  await expect(page.locator("#energy-playback-label")).toHaveText("Year by year");
});

test("playback waits for a slow frame and ignores its response after a product change", async ({ page }) => {
  await page.clock.install();
  const requested = [];
  let releaseFrame;
  const frameGate = new Promise(resolve => { releaseFrame = resolve; });
  await page.route("**/api/v1/trade/energy/flows?*", async route => {
    const url = new URL(route.request().url());
    requested.push(url.searchParams.get("period"));
    if (url.searchParams.get("product") === "petroleum" && url.searchParams.get("period") === "202602") await frameGate;
    await route.fulfill({ contentType: "application/json", body: JSON.stringify(flows(url)) });
  });
  await page.goto("/deep-dives/energy-trade/?lang=en&frequency=M&period=202601&country=NOR");
  await expect(page.locator("#energy-map [data-edge]")).toHaveCount(2);
  await page.locator("#energy-play").click();
  await page.clock.runFor(1500);
  await expect(page.locator("#energy-map")).toHaveAttribute("aria-busy", "true");
  await page.clock.runFor(5000);
  expect(requested).not.toContain("202603");
  await expect(page.locator("#energy-map [data-edge]")).toHaveCount(2);
  await page.locator('[data-product="lng"]').click();
  await expect(page.locator("#energy-status")).toContainText("LNG");
  releaseFrame();
  await expect(page.locator("#energy-country")).toHaveValue("NOR");
  await expect(page.locator("#energy-play")).toBeDisabled();
  await expect(page.locator("#energy-map svg")).toHaveAttribute("aria-label", "LNG · Jan 2026");
});

test("play becomes available after the first frame is ready", async ({ page }) => {
  let releaseFrame;
  const frameGate = new Promise(resolve => { releaseFrame = resolve; });
  await page.route("**/api/v1/trade/energy/flows?*", async route => {
    await frameGate;
    await route.fulfill({ contentType: "application/json", body: JSON.stringify(flows(new URL(route.request().url()))) });
  });
  await page.goto("/deep-dives/energy-trade/?lang=en");
  await expect(page.locator("#energy-period")).toHaveValue("2025");
  await expect(page.locator("#energy-map")).toHaveAttribute("aria-busy", "true");
  await expect(page.locator("#energy-play")).toBeDisabled();
  releaseFrame();
  await expect(page.locator("#energy-play")).toBeEnabled();
  await page.locator("#energy-play").click();
  await expect(page.locator("#energy-period")).toHaveValue("2024");
});

// Two years in which Germany buys the same tonnes at a higher price, with one unusable and one estimated weight.
function pricedFlows(url, { estimated = false } = {}) {
  const response = flows(url), before = url.searchParams.get("period") === "2024";
  const route = (origin, market, value, tonnes, guess = false) => ({ origin, market, value_usd: value, net_weight_kg: tonnes * 1000, net_weight_is_estimated: guess });
  const norway = { code: "NOR", iso2: "NO", name: "Norway" }, germany = { code: "DEU", iso2: "DE", name: "Germany" }, mexico = { code: "MEX", iso2: "MX", name: "Mexico" }, emirates = { code: "ARE", iso2: "AE", name: "United Arab Emirates" };
  response.data.routes = [
    route(norway, germany, before ? 400e6 : 600e6, 1e6, estimated),
    route(norway, mexico, 100e6, 5e9),
    ...(before ? [route(norway, emirates, 50e6, 125e3)] : []),
  ];
  return response;
}
const usePricedFlows = (page, options) => page.route("**/api/v1/trade/energy/flows?*", (route) => route.fulfill({ contentType: "application/json", body: JSON.stringify(pricedFlows(new URL(route.request().url()), options)) }));

test("price and quantity are separated for the same buyers and unusable weights stay out", async ({ page }) => {
  await usePricedFlows(page);
  await page.goto("/deep-dives/energy-trade/?lang=en");
  await page.locator("#price").scrollIntoViewIfNeeded();
  await expect(page.locator("#energy-price-lead")).toHaveText("In 2025 the one comparable country paid 50% more for crude oil than in 2024. It bought about the same amount (0.0%); the average price per tonne rose 50%.");
  await expect(page.locator("#energy-price-note")).toContainText("1 to 1 countries, 86% to 86% of reported import value");
  await expect(page.locator("#energy-price-chart")).toHaveAttribute("data-chart-component", "line");
  await expect(page.locator("#energy-answer-source")).toContainText("Shares by weight are not shown");
  await expect(page.locator("#energy-missing")).toContainText("Missing for 2025: United Arab Emirates (last report in the data: 2024). Türkiye and Taiwan never appear as buyers");
  await page.locator("#energy-country").selectOption("DEU");
  await expect(page.locator("#energy-price-title")).toHaveText("Germany: price and quantity, 2024–2025");
  await expect(page.locator("#energy-price-lead")).toContainText("In 2025 Germany paid 50% more for crude oil than in 2024.");
  await expect(page.locator("#energy-country-answer")).toContainText("1 million tonnes, on average US$600 per tonne.");
  await page.locator("#energy-country").selectOption("MEX");
  await expect(page.locator("#energy-price-lead")).toContainText("Mexico’s quantities for 2024 and 2025 cannot be compared.");
  await expect(page.locator("#energy-price-chart")).toBeHidden();
  await expect(page.locator("#energy-country-answer")).not.toContainText("tonne");
});

test("weights estimated by UN Comtrade are never used to explain a price change", async ({ page }) => {
  await usePricedFlows(page, { estimated: true });
  await page.goto("/deep-dives/energy-trade/?lang=en&country=DEU");
  await page.locator("#price").scrollIntoViewIfNeeded();
  await expect(page.locator("#energy-price-lead")).toContainText("cannot be compared");
  await expect(page.locator("#energy-price-chart")).toBeHidden();
});

test("the table marks weights and every route can be downloaded", async ({ page }) => {
  await usePricedFlows(page);
  await page.goto("/deep-dives/energy-trade/?lang=en");
  await page.locator(".energy-route-table summary").click();
  await expect(page.locator("#energy-routes tr").nth(0).locator("td")).toHaveText(["Norway", "Germany", "US$600m", "85.7%", "1", "600"]);
  await expect(page.locator("#energy-routes tr").nth(1).locator("td").nth(4)).toHaveText("—");
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#energy-download").click()]);
  expect(download.suggestedFilename()).toBe("energy-trade-petroleum-2025.csv");
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const lines = Buffer.concat(chunks).toString("utf8").split("\n");
  expect(lines).toHaveLength(3);
  expect(lines[0]).toContain("value_usd_current,net_weight_kg,weight_estimated_by_un_comtrade,weight_consistent_with_value");
  expect(lines[1].split(",")).toEqual(["2025", "270900", "NOR", "Norway", "DEU", "Germany", String(600e6), String(1e9), "no", "yes"]);
  expect(lines[2].split(",").slice(5)).toEqual(["Mexico", String(100e6), String(5e12), "no", "no"]);
});

test("the map keeps its lines while they change, and the player stays above it on a laptop", async ({ page, isMobile }) => {
  test.skip(isMobile, "phones get the numbered list");
  await page.setViewportSize({ width: 1440, height: 780 });
  await page.route("**/api/v1/trade/energy/flows?*", (route) => {
    const url = new URL(route.request().url()), response = flows(url);
    if (url.searchParams.get("period") === "2024") response.data.routes[1].value_usd = 5;
    return route.fulfill({ contentType: "application/json", body: JSON.stringify(response) });
  });
  await page.goto("/deep-dives/energy-trade/?lang=en&period=2024");
  await expect(page.locator("#energy-map [data-edge]")).toHaveCount(3);
  await page.evaluate(() => { window.firstLine = document.querySelector("#energy-map [data-edge='0']"); window.mapSvg = document.querySelector("#energy-map svg"); });
  await page.locator("#energy-play").click();
  await expect(page.locator("#energy-playback-period")).toHaveText("2025");
  await expect(page.locator("#energy-play")).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => window.firstLine.isConnected && window.mapSvg.isConnected)).toBe(true);
  // Pressing Play brings the whole stage into view, clear of the header and the section bar.
  await expect.poll(() => page.evaluate(() => { const box = document.querySelector(".psd-map-stage").getBoundingClientRect(); return box.top >= 100 && box.bottom <= innerHeight; })).toBe(true);
  const order = await page.evaluate(() => [document.querySelector("#energy-play").getBoundingClientRect().bottom, document.querySelector("#energy-map").getBoundingClientRect().top]);
  expect(order[0]).toBeLessThan(order[1]);
});
