import { test, expect } from "@playwright/test";

const report = "/deep-dives/capital-cities/";

test("capital-city report identifies fiscal figures as plans", async ({ page }) => {
  await page.goto(`${report}?city=prague-cz&lang=en`, { waitUntil: "networkidle" });
  await expect(page.locator("#capital-plan-note")).toContainText("plans, not actual spending");
  await expect(page.locator("#capital-plan-note")).toContainText("European Central Bank rate of 20 August 2026");
  await expect(page.locator("#budget-capacity h3")).toHaveText("Planned city spending per resident, 2026");
  await expect(page.locator("#capital-city-readout")).toContainText("adopted plan");
  await expect(page.locator("#capital-city-readout")).toContainText("24.153 CZK per euro");
  await expect(page.locator("#balance-lead")).toContainText("Prague plans to spend 6.8% more than its revenue");
});

test("capital-city report uses one resident count per city and marks weak comparisons", async ({ page }) => {
  await page.goto(`${report}?city=prague-cz&lang=en`, { waitUntil: "networkidle" });
  const row = (list, id) => page.locator(`${list} [data-select-city="${id}"]`);
  // 18,279,256 nights / 365 / 1,398,674 residents of the area the budget covers.
  await expect(row("#capital-ranking", "prague-cz").locator("b")).toHaveText("3.6");
  await expect(row("#similar-guests", "prague-cz").locator("b")).toHaveText("3.6");
  await expect(row("#similar-budgets", "prague-cz").locator("b")).toHaveText("€3,914");
  await expect(row("#similar-budgets", "paris-fr")).toHaveCount(0);
  await expect(page.locator("#similar-note")).toContainText("3 of these 4 cities have a figure");
  await expect(row("#capital-ranking", "copenhagen-dk")).toHaveClass(/is-weak/);
  await expect(row("#capital-ranking", "copenhagen-dk")).toContainText("2013");
  await expect(row("#capital-ranking", "dublin-ie")).toHaveClass(/is-weak/);
  await expect(row("#capital-ranking", "rome-it")).not.toHaveClass(/is-weak/);
});

test("capital-city report follows the chosen city by click, keyboard and URL", async ({ page }) => {
  await page.goto(`${report}?city=prague-cz&lang=en`, { waitUntil: "networkidle" });
  await page.locator('#capital-ranking [data-select-city="rome-it"]').click();
  await expect(page).toHaveURL(/city=rome-it/);
  await expect(page.locator("#capital-pressure-city")).toHaveValue("rome-it");
  await expect(page.locator("h1")).toHaveText("Rome hosts 4.3 overnight guests a day per 100 residents; the median capital hosts 2.0");
  await expect(page.locator("#similar-guests .cap-row")).toHaveCount(9);
  await expect(page.locator("#similar-budgets .cap-row")).toHaveCount(2);
  await expect(page.locator("#similar-note")).toContainText("2 of these 9 cities have a figure");
  await expect(page.locator("#similar-note")).toContainText("Rome: day-to-day spending is only 38% of the total");
  const rome = page.locator('#capital-ranking [data-select-city="rome-it"]');
  await expect(rome).toBeFocused();
  await rome.press("ArrowDown");
  await expect(page.locator('#capital-ranking [data-select-city="prague-cz"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/city=prague-cz/);
  await page.locator("#capital-ranking-chart").getByRole("button", { name: "Table" }).click();
  await expect(page.locator("#capital-ranking-chart table tbody tr")).toHaveCount(28);
});

test("capital-city report compares spending only within one type of budget", async ({ page }) => {
  await page.goto(`${report}?city=prague-cz&lang=en`, { waitUntil: "networkidle" });
  await expect(page.locator("#capital-compare")).toHaveText("Compare spending only between cities with the same type of budget. Berlin also pays for its own police and universities, so its €12,431 per resident cannot be compared with Prague's €3,914.");
  await expect(page.locator(".capital-type")).toHaveCount(4);
  await expect(page.locator("#budget-type-wide .cap-row")).toHaveCount(2);
  await expect(page.locator("#budget-type-region .cap-row")).toHaveCount(3);
  await expect(page.locator(".capital-types [data-select-city]")).toHaveCount(28);
  // The "similar cities" bars show only cities with the chosen city's type of budget.
  await expect(page.locator("#similar-budgets .cap-row")).toHaveCount(3);
  await page.locator("#budget-type-upper [data-select-city='budapest-hu']").click();
  await expect(page.locator("#budget-type-upper")).toHaveClass(/is-current/);
  await expect(page.locator("#similar-budgets .cap-row")).toHaveCount(1);
  await expect(page.locator("#similar-note")).toContainText("Budapest has no figure");
});

test("capital-city report is Czech throughout in Czech", async ({ page }) => {
  await page.goto(`${report}?city=copenhagen-dk&lang=cs`, { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toHaveText("Kodaň denně ubytuje 6,4 hosta na 100 obyvatel (počet obyvatel z roku 2013), medián hlavních měst je 2,0");
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/Prague|Warsaw|Copenhagen|Vienna|municipality|budget/i);
});

test("capital-city report fits a narrow phone and keeps its sticky section menu below the header", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`${report}?city=rome-it&lang=en`, { waitUntil: "networkidle" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.locator("#method").evaluate((node) => node.scrollIntoView({ behavior: "instant" }));
  const overlap = await page.evaluate(() => document.querySelector("psd-site-header header").getBoundingClientRect().bottom - document.querySelector(".deep-topic-rail").getBoundingClientRect().top);
  expect(overlap).toBeLessThanOrEqual(1);
});

test("capital-city atlas keeps plan and actual sections visually separate", async ({ page }) => {
  await page.goto("/eu-capitals.html?city=prague-cz&lang=en", { waitUntil: "networkidle" });
  await expect(page.locator('[data-i18n="thBudget"]')).toHaveText("Plan expenditure");
  await expect(page.locator('[data-i18n="thBalance"]')).toHaveText("Plan balance");
  await expect(page.locator("#city-detail .stage-plan").first()).toContainText(/budget plan/i);
  await expect(page.locator("#city-detail .fiscal-kpis")).toContainText("Planned gap before financing");
  await expect(page.locator("#city-detail .stage-actual")).toContainText(/actual/i);
  await expect(page.locator("#city-detail .stage-context")).toContainText(/observed context/i);
});

test("capital-city atlas uses the report's resident counts and budget types", async ({ page }) => {
  await page.goto("/eu-capitals.html?city=prague-cz&lang=en", { waitUntil: "networkidle" });
  const cell = (id, column) => page.locator(`#capital-table-body [data-city-id="${id}"] td`).nth(column);
  await expect(cell("prague-cz", 3)).toContainText("1.4m");
  await expect(cell("prague-cz", 3)).toContainText("2025");
  await expect(cell("prague-cz", 5)).toContainText("13.1");
  await expect(page.locator("#city-detail .fiscal-kpis")).toContainText("24.153 CZK per euro");
  await expect(page.locator('#capital-table-body [data-city-id="london-gb"]')).toHaveClass(/scope-upper/);
  await expect(cell("london-gb", 0)).toContainText("districts separate");
  await expect(page.locator("#capital-table-body td:nth-child(4) .data-warning")).toHaveCount(8);
  await expect(cell("copenhagen-dk", 3)).toContainText("2013, older resident count");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
