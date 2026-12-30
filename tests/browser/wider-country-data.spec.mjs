import { test, expect } from "@playwright/test";

// The country profile files carry far more countries than the seventeen full profiles.
// New entries have gaps on purpose: these tests fail when a gap reaches the reader as
// "undefined", "NaN" or a zero, or when a count is typed instead of measured.
const BROKEN = /\b(undefined|NaN|null|Infinity)\b/;
const visibleText = (page, selector) => page.locator(selector).evaluateAll((nodes) => nodes.map((node) => node.innerText).join("\n"));
const published = async (page, name) => {
  const response = await page.request.get(`/data/countries/profiles/${name}.v2.json`);
  expect(response.ok(), name).toBe(true);
  return (await response.json()).countries;
};

for (const [code, language] of [["HUN", "en"], ["LIE", "cs"], ["MEX", "en"], ["ITA", "cs"]]) {
  test(`${code} profile hides what its health and function data lacks (${language})`, async ({ page }) => {
    const health = await published(page, "country-health");
    await page.goto(`/countries/${code.toLowerCase()}?lang=${language}`, { waitUntil: "networkidle" });
    await expect(page.locator("#healthcare-system")).toBeVisible();
    expect(await visibleText(page, "main")).not.toMatch(BROKEN);
    if (!health[code].architecture_en) await expect(page.locator(".country-health-architecture")).toBeHidden();
  });
}

test("a missing health figure is a dash, never a zero", async ({ page }) => {
  await page.goto("/countries/lie?lang=en", { waitUntil: "networkidle" });
  const values = await page.locator("#country-health-kpis article strong").allInnerTexts();
  expect(values).toHaveLength(4);
  expect(values.filter((value) => value.trim() === "—").length).toBeGreaterThan(0);
  expect(values.filter((value) => /^(intl\$ )?0(\.0)?\b/.test(value.trim()))).toEqual([]);
});

test("function tables count every country and keep the chosen one in view", async ({ page }) => {
  const count = Object.keys(await published(page, "country-functional-budgets")).length;
  await page.goto("/countries/hun?lang=en", { waitUntil: "networkidle" });
  const section = page.locator("#healthcare");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toContainText(`${count} countries`);
  await expect(section.locator("tbody tr")).toHaveCount(count);
  const inside = () => section.locator("tbody tr.selected td").first().evaluate((cell) => {
    const row = cell.getBoundingClientRect(), frame = cell.closest(".function-table-wrap").getBoundingClientRect();
    return row.top >= frame.top - 1 && row.bottom <= frame.bottom + 1;
  });
  expect(await inside()).toBe(true);
  await section.locator(".function-table-wrap").evaluate((frame) => { frame.scrollTop = frame.scrollHeight; });
  expect(await inside()).toBe(true);
});

test("the transportation page serves new countries and says what is missing", async ({ page }) => {
  const count = Object.keys(await published(page, "country-functional-budgets")).length;
  const detail = await published(page, "transport-budget-detail");
  await page.goto("/deep-dives/transportation/?code=HUN&lang=en", { waitUntil: "networkidle" });
  await expect(page.locator("#deep-dive-country")).toHaveValue("HUN");
  await expect(page.locator("#tr-title")).toContainText("Hungary spends");
  await expect(page.locator("#compare-spending summary")).toContainText(`${count} countries`);
  expect(await visibleText(page, "main")).not.toMatch(BROKEN);
  expect(detail.HUN.records.length).toBeGreaterThan(0);
  await page.goto("/deep-dives/transportation/?code=BRA&lang=cs", { waitUntil: "networkidle" });
  await expect(page.locator("#tr-title")).toContainText("srovnatelné výdaje na dopravu zatím chybí");
  await expect(page.locator("#tr-facts")).toBeHidden();
  expect(await visibleText(page, "main")).not.toMatch(BROKEN);
});

test("health comparisons open with a readable group and can show every country", async ({ page }) => {
  const countries = await published(page, "country-health-performance");
  const total = Object.values(countries).filter((country) => Number.isFinite(country.outcomes?.life_expectancy_years?.value)).length;
  await page.goto("/deep-dives/health/?code=HUN&lang=en", { waitUntil: "networkidle" });
  const ranking = page.locator(".health-performance-ranking"), rows = ranking.locator("button:not([data-performance-all])");
  expect(await rows.count()).toBeLessThan(25);
  await expect(ranking.locator("button.selected")).toContainText("Hungary");
  await ranking.locator("[data-performance-all]").click();
  await expect(rows).toHaveCount(total);
  expect(await visibleText(page, "main")).not.toMatch(BROKEN);
});

test("OECD rankings keep the true rank, add the rest on request and never overflow on mobile", async ({ page }) => {
  const countries = await published(page, "oecd-key-metrics");
  const total = Object.values(countries).filter((country) => Number.isFinite(country.tax?.autonomy?.local?.autonomous_share_pct)).length;
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/deep-dives/tax-burden/?code=ITA&lang=en", { waitUntil: "networkidle" });
  const list = page.locator("#tb-local .tb-rank");
  await expect(list).toBeVisible();
  await expect(list.locator("li")).not.toHaveCount(total);
  await expect(page.locator('[data-tb-all="tb-local"]')).toHaveText(`Show all ${total} countries`);
  await page.locator('[data-tb-all="tb-local"]').click();
  await expect(list.locator("li")).toHaveCount(total);
  await expect(list).toContainText("Italy");
  expect(await visibleText(page, "main")).not.toMatch(BROKEN);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
