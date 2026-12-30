import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

const dataset = JSON.parse(await readFile("data/cz-public-employment.v1.json", "utf8"));
const latest = dataset.history.at(-1);
const number = (value) => new Intl.NumberFormat("en-GB", {maximumFractionDigits: 0}).format(value);

const signed = (value) => `${value > 0 ? "+" : value < 0 ? "\u2212" : ""}${number(Math.abs(value))}`;
const functionCount = dataset.compensation.change_by_function.length;

test("public-employment language switch translates the report in both directions", async ({ page }) => {
  await page.goto("/deep-dives/public-employment/?lang=en#growth", {waitUntil: "networkidle"});
  await page.locator('[data-lang="cs"]').click();
  await expect(page).toHaveURL(/\?lang=cs#growth$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "cs");
  await expect(page).toHaveTitle("Veřejná zaměstnanost — Public Spending Data");
  await expect(page.locator("h1")).toHaveText("Téměř čtvrtina zaměstnanců v Česku pracuje pro veřejný sektor");
  await expect(page.locator("#employment-service-change")).toContainText("Veřejné podniky");
  await expect(page.locator('[data-lang="cs"]')).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => localStorage.getItem("psd-lang"))).toBe("cs");

  await page.locator('[data-lang="en"]').click();
  await expect(page).toHaveURL(/\?lang=en#growth$/);
  await expect(page.locator("h1")).toHaveText("Nearly one in four Czech employees works for the public sector");
  await expect(page.locator("#employment-service-change")).toContainText("Public companies");
  await expect(page.locator('[data-lang="en"]')).toHaveAttribute("aria-pressed", "true");
});

test("public-employment report shows the published totals and source layers", async ({ page }) => {
  const runtimeErrors = [];
  const datasetRequests = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") runtimeErrors.push(message.text()); });
  page.on("request", (request) => {
    if (request.url().includes("cz-public-employment.v1.json")) datasetRequests.push(request.url());
  });

  await page.goto("/deep-dives/public-employment/?lang=en", {waitUntil: "networkidle"});

  await expect(page.locator("#employment-hero-total")).toHaveText(number(latest.public_sector_fte));
  await expect(page.locator("#employment-hero-share")).toHaveText(/24\.2\s%/);
  await expect(page.locator("#employment-hero-change")).toContainText("+121,744 since 2015");
  await expect(page.locator("#employment-squares i")).toHaveCount(100);
  await expect(page.locator('#employment-squares i[style="--fill:100%"]')).toHaveCount(24);
  await expect(page.locator("#employment-squares")).toHaveAttribute("aria-label", /24\.2 of 100 squares/);

  await expect(page.locator("#employment-growth-split")).toContainText(number(dataset.growth.general_government_change_fte));
  await expect(page.locator("#employment-growth-split")).toContainText(number(dataset.growth.public_corporations_change_fte));
  await expect(page.locator("#employment-regulated-growth tbody tr")).toHaveCount(dataset.growth.state_regulated_comparison.components.length);
  for (const row of dataset.growth.state_regulated_comparison.components) await expect(page.locator("#employment-regulated-growth")).toContainText(signed(row.change_employees));

  await expect(page.locator("#employment-school-growth")).toContainText(signed(dataset.growth.regional_education_evidence.change_fte));
  await expect(page.locator("#employment-profession-growth tbody tr")).toHaveCount(dataset.growth.education_profession_comparison.components.length);
  await expect(page.locator("#employment-profession-growth")).toContainText("Teaching assistants");
  await expect(page.locator("#employment-profession-growth")).toContainText("+9,139.2");

  await expect(page.locator("#employment-history-chart svg")).toBeVisible();
  await expect(page.locator("#employment-history-body tr")).toHaveCount(dataset.history.length);
  await expect(page.locator("#employment-history-body tr").first()).toContainText("164,412*");

  await expect(page.locator("#employment-history-tiles")).toContainText(/56\s% of the 217,240 jobs added/);
  await expect(page.locator("#employment-history-tiles")).toContainText("+95,496");
  await expect(page.locator("#employment-history-tiles")).toContainText(/highest at 24\.5\s% in 2022/);
  await expect(page.locator("#employment-cost-years tr")).toHaveCount(dataset.compensation.history.length);
  await expect(page.locator("#employment-pay-note")).toContainText("highest in 2021, at CZK 52,364");

  await expect(page.locator("#employment-cost-kpis")).toContainText(number(dataset.compensation.headline.average_monthly_cost_2024_czk));
  await expect(page.locator("#employment-cost-chart svg")).toBeVisible();
  await expect(page.locator("#employment-function-growth tbody tr")).toHaveCount(functionCount);
  await expect(page.locator("#employment-salary-comparison tbody tr")).toHaveCount(dataset.growth.state_regulated_comparison.salary_comparison.length);

  await expect(page.locator("#employment-entity-status")).toContainText(number(dataset.entity_resolution.registered_entities));
  await expect(page.locator("#employment-entity-status")).toContainText(number(dataset.entity_resolution.entities_with_employee_observation));
  await expect(page.locator("#employment-sources a")).toHaveCount(dataset.sources.length);
  expect(datasetRequests).toHaveLength(1);
  expect(new URL(datasetRequests[0]).searchParams.get("v")).toBe(dataset.schema_version);
  expect(runtimeErrors).toEqual([]);
});

test("public-employment service rows add up to the published totals", async ({ page }) => {
  await page.goto("/deep-dives/public-employment/?lang=en", {waitUntil: "networkidle"});
  const rows = page.locator("#employment-reconciliation tbody tr");
  await expect(rows).toHaveCount(functionCount + 1);
  const values = await rows.evaluateAll((nodes) => nodes.map((node) => [...node.querySelectorAll("td:not(.bar)")].map((cell) => Number(cell.textContent.replace(/[≈+,]/g, "").replace("\u2212", "-")))));
  const sums = [0, 1, 2].map((column) => values.reduce((sum, row) => sum + row[column], 0));
  expect(sums).toEqual([dataset.history[0].public_sector_fte, latest.public_sector_fte, dataset.growth.public_sector_change_fte]);
  // Service rows are estimates and say so; public companies are not.
  await expect(page.locator('#employment-reconciliation [data-row-id="education"]')).toContainText("≈286,643");
  await expect(page.locator('#employment-reconciliation [data-row-id="public_companies"]')).not.toContainText("≈");
  await expect(page.locator("#employment-service-change li")).toHaveCount(functionCount + 1);
  await expect(page.locator("#employment-service-change li").first()).toContainText("+61,234");
});

test("public-employment figures written into headings match the dataset", async () => {
  const source = await readFile("public-employment.js", "utf8");
  const { growth, compensation, international_benchmark: benchmark } = dataset;
  const czechia = benchmark.countries.find((row) => row.country_code === "CZE");
  const [start, end] = [dataset.history[0], latest];
  const rest = (row) => row.total_economy_fte - row.public_sector_fte;
  expect(source).toContain(`Public jobs grew by ${Math.round((end.public_sector_fte / start.public_sector_fte - 1) * 100)}\u00a0%, the rest of the economy by ${Math.round((rest(end) / rest(start) - 1) * 100)}\u00a0%`);
  expect(source).toContain(`Schools added ${number(growth.regional_education_evidence.change_fte)} full-time jobs`);
  expect(source).toContain(`state-regulated pay, +${number(growth.state_regulated_comparison.change_employees)} employees`);
  expect(source).toContain(`costs CZK ${number(compensation.headline.average_monthly_cost_2024_czk)} a month`);
  expect(source).toContain(`extra CZK ${(compensation.headline.change_czk_m / 1000).toFixed(1)}bn`);
  expect(source).toContain(`mid-table in Europe at ${czechia.latest_value_pct.toFixed(1)}\u00a0%`);
  expect(source).toContain(`The ${dataset.headline.public_sector_share_pct.toFixed(1)}\u00a0% is a share of all employees`);
});

test("public-employment Europe chart keeps the neighbours visible and opens to every country", async ({ page }) => {
  await page.goto("/deep-dives/public-employment/?lang=en", {waitUntil: "networkidle"});
  const benchmark = page.locator("#employment-benchmark");
  for (const country of ["Slovakia", "Austria", "Poland", "Germany"]) await expect(benchmark).toContainText(country);
  await expect(benchmark).toContainText(/OECD average 18\.4\s%/);
  await expect(page.locator(".employment-benchmark-row.is-czech")).toContainText("Czechia");
  await expect(page.locator(".employment-benchmark-row.is-czech")).toContainText(/17\.8\s%/);
  await expect(page.locator(".employment-benchmark-row")).toHaveCount(9);
  await page.locator(".employment-benchmark-toggle").click();
  await expect(page.locator(".employment-benchmark-row")).toHaveCount(dataset.international_benchmark.country_count);
  await expect(page.locator(".employment-benchmark-toggle")).toHaveAttribute("aria-expanded", "true");
  // The OECD publishes one frozen share for Croatia, so no change is claimed; Latvia's jump is marked.
  await expect(page.locator(".employment-benchmark-row", { hasText: "Croatia" }).locator("em")).toHaveText("—*");
  await expect(page.locator(".employment-benchmark-row", { hasText: "Latvia" }).locator("em")).toHaveText("+4.5 pp†");
  await expect(page.locator(".employment-benchmark-row", { hasText: "Slovenia" }).locator("em")).toHaveText("0.0 pp");
  await expect(benchmark).toContainText("Croatia: the OECD gives the same share");
  await expect(page.locator("#employment-benchmark-why")).toContainText(/20\.7\s%/);
});

test("public-employment tables fit and the section menu stays in view", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/deep-dives/public-employment/?lang=en", {waitUntil: "networkidle"});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    expect(await page.locator(".employment-card table").evaluateAll((tables) => tables.filter((table) => table.offsetWidth && table.getBoundingClientRect().right > table.closest(".employment-card").getBoundingClientRect().right).length)).toBe(0);
  }
  await page.locator("#pay").scrollIntoViewIfNeeded();
  await expect(page.locator(".deep-topic-rail")).toBeInViewport();
});

test("public-employment dataset reconciles with itself", async () => {
  expect(latest.public_sector_fte).toBe(latest.general_government_fte + latest.public_corporations_combined_fte);
  expect(dataset.growth.public_sector_change_fte).toBe(dataset.growth.general_government_change_fte + dataset.growth.public_corporations_change_fte);
  expect(dataset.growth.state_regulated_comparison.components.reduce((sum, row) => sum + row.change_employees, 0)).toBe(dataset.growth.state_regulated_comparison.change_employees);
  expect(dataset.compensation.change_by_function.reduce((sum, row) => sum + row.change_czk_m, 0)).toBe(dataset.compensation.headline.change_czk_m);
  expect(dataset.compensation.history.every((row) => row.compensation_employees_czk_m === row.wages_salaries_czk_m + row.employer_social_contributions_czk_m)).toBe(true);
});

test("every employment explorer tree reconciles within its declared scope", async () => {
  const visit = (node) => {
    if (!node.children?.length) return;
    const childrenTotal = node.children.reduce((sum, child) => sum + child.value, 0);
    expect(Math.abs(childrenTotal - node.value)).toBeLessThanOrEqual(0.11);
    node.children.forEach(visit);
  };
  dataset.employment_explorer.scopes.forEach((scope) => visit(scope.root));
});

test("European employment benchmark is ranked and keeps the OECD boundary separate", async () => {
  const benchmark = dataset.international_benchmark;
  const czechia = benchmark.countries.find((row) => row.country_code === "CZE");
  expect(benchmark.country_count).toBe(29);
  expect(benchmark.czech_rank).toBe(14);
  expect(czechia.latest_value_pct).toBe(17.78);
  expect(benchmark.oecd_average.latest_value_pct).toBe(18.41);
  expect(benchmark.countries.every((row, index, rows) => index === 0 || rows[index - 1].latest_value_pct >= row.latest_value_pct)).toBe(true);
  expect(benchmark.metric).toBe("general_government_employment_as_pct_total_employment");
});

test("public-employment English shell releases the paint guard immediately", async ({ page }) => {
  await page.goto("/deep-dives/public-employment/?lang=en", {waitUntil: "domcontentloaded"});
  await expect.poll(
    () => page.locator("html").getAttribute("data-language-pending"),
    { timeout: 1500 },
  ).toBeNull();
  await expect(page.locator("#growth h2")).toBeVisible();
});

test("public-employment report is discoverable from the Czech budget and report index", async ({ page }) => {
  await page.goto("/cesky-rozpocet.html?lang=en", {waitUntil: "networkidle"});
  const bridge = page.locator(".public-employment-bridge");
  await expect(bridge).toBeVisible();
  await expect(bridge).toContainText("New complete employment boundary");
  await expect(bridge).toHaveAttribute("href", /\/deep-dives\/public-employment\/\?lang=en$/);

  await page.goto("/deep-dives/?lang=en", {waitUntil: "networkidle"});
  await expect(page.locator("#public-employment")).toBeVisible();
  await expect(page.locator("#public-employment")).toContainText("Public employment");
});
