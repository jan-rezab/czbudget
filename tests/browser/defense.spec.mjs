import { expect, test } from "@playwright/test";

const setYear = (page, year) => page.locator("#blocks-year").evaluate((input, value) => {
  input.value = String(value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}, year);

test.beforeEach(async ({ page }) => {
  await page.route("**/data/defense-outlook.v1.json", route => route.fulfill({ json: null }));
});

test("2026 outlook marks measure-specific fallbacks and keeps history readable", async ({ page }) => {
  await page.route("**/data/defense-outlook.v1.json", route => route.fulfill({ json: {
    schema_version: "defense-outlook.v1",
    year: 2026,
    aggregates: {
      nato_total: { current_usd: 1550000, gdp_share: 3.1 },
      nato_europe_canada: { current_usd: 545000, gdp_share: 2.8 },
    },
    countries: {
      USA: {
        measures: { current_usd: 1005000, gdp_share: 3.2 },
        status: "nato_estimate",
        sources: [{ title: "Test NATO source", url: "https://example.com/nato" }],
      },
      POL: { measures: { current_usd: 54500, gdp_share: 4.7 }, status: "nato_estimate" },
      CHN: { measures: { current_usd: 280000 }, status: "national_budget" },
    },
  } }));
  for (const [lang, heading, markers] of [
    ["en", "2026", ["NATO estimate", "2025 SIPRI figure"]],
    ["cs", "2026", ["odhad NATO", "údaj SIPRI za rok 2025"]],
  ]) {
    await page.goto(`/deep-dives/defense/?lang=${lang}&code=USA`, { waitUntil: "networkidle" });
    await expect(page.locator("#blocks-year-value")).toHaveText(heading);
    await expect(page.locator("#comparison-note")).toContainText("* =");
    await expect(page.locator("#blocks-note")).toContainText("* =");
    const american = page.locator('.defense-rank-row[data-code="USA"]');
    const iceland = page.locator('.defense-rank-row[data-code="ISL"]');
    await expect(american.locator("strong")).not.toContainText("*");
    await expect(iceland.locator("strong")).toContainText("*");
    await expect(iceland.locator("strong")).toHaveAttribute("title", `2025 · ${markers[1]}`);
    await expect(page.locator("#defense-kpis article").first()).toContainText(markers[0]);
    await expect(page.locator("#defense-kpis article").nth(2)).toContainText(markers[1]);
    await expect(page.locator("#trend-latest")).toContainText("2025");
    await expect(page.locator("#national-sources")).toContainText("Test NATO source");
    await expect(page.locator("#defense-blocks figure").nth(1).locator("figcaption > span")).toContainText("*");
    await expect(page.locator("#defense-blocks figure").nth(3).locator("figcaption > span")).not.toContainText("*");
    await setYear(page, 2025);
    await expect(page.locator("#blocks-year-value")).toHaveText("2025");
    await expect(iceland.locator("strong")).not.toContainText("*");
  }
});

test("defense blocks compare NATO with Russia, China and Ukraine", async ({ page }) => {
  const response = await page.goto("/deep-dives/defense/?lang=en&code=CZE", { waitUntil: "networkidle" });
  expect(response?.ok()).toBeTruthy();

  await expect(page.locator("#blocks-meta img")).toHaveCount(4);
  expect(await page.locator("#blocks-meta img").evaluateAll(images =>
    images.every(image => image.complete && image.naturalWidth > 0))).toBe(true);
  await expect(page.locator("main > section").last()).toHaveAttribute("id", "method");
  await expect(page.locator(".defense-bloc")).toHaveCount(4);
  const captions = page.locator(".defense-bloc figcaption strong");
  await expect(captions).toHaveText(["All NATO members", "Ukraine", "Russia", "China"]);
  await expect(page.locator(".defense-bloc").first().locator("figcaption span")).toHaveText("$1,581bn");
  await expect(page.locator(".defense-bloc").first().locator("figcaption small")).toHaveText("32 member states");
  await expect(page.locator("#blocks-year-value")).toHaveText("2025");

  // Dropping the US is the comparison the alliance argues about; it must recompute, not re-label.
  await page.locator("#blocks-include-us").uncheck();
  await expect(captions.first()).toHaveText("NATO members without the US");
  await expect(page.locator(".defense-bloc").first().locator("figcaption small")).toHaveText("31 member states");
  await expect(page.locator(".defense-bloc").first().locator("figcaption span")).toHaveText("$627bn");
  await page.locator("#blocks-include-us").check();

  await setYear(page, 2014);
  await expect(page.locator("#blocks-year-value")).toHaveText("2014");
  await expect(page.locator(".defense-bloc").first().locator("figcaption span")).toHaveText("$962bn");
  await expect(page.locator("#ranking-meta div").first()).toContainText("2014");
});

test("every block run carries a hover readout and a legend entry", async ({ page }) => {
  await page.goto("/deep-dives/defense/?lang=en&code=CZE", { waitUntil: "networkidle" });
  const legend = page.locator("#blocks-legend button");
  await expect(legend.first()).toContainText("United States");
  await expect(legend).toHaveCount(await page.locator(".defense-bloc").first().locator("path").count());
  await expect(page.locator("#blocks-legend h3")).toContainText("member states");

  const americanBlocks = page.locator('.defense-bloc svg path[data-code="USA"]');
  // Use the center of a painted U.S. block in the current viewBox. A fixed
  // viewport offset can land in a gap and a scroll can dismiss the tooltip.
  await americanBlocks.evaluate(path => {
    const [, x, y, size] = /^M(\d+),(\d+)h(\d+)/.exec(path.getAttribute("d"));
    const grid = path.ownerSVGElement;
    const rect = grid.getBoundingClientRect();
    const view = grid.viewBox.baseVal;
    path.dispatchEvent(new PointerEvent("pointermove", {
      bubbles: true,
      clientX: rect.left + (Number(x) + Number(size) / 2) * rect.width / view.width,
      clientY: rect.top + (Number(y) + Number(size) / 2) * rect.height / view.height,
    }));
  });
  const tooltip = page.locator("#defense-tooltip");
  await expect(tooltip).toBeVisible();
  await expect(tooltip.locator(".tip-head")).toContainText("2025");
  await expect(tooltip).toContainText("United States");
  await expect(tooltip.locator(".tip-row").nth(1)).toContainText("954");   // one block per billion
});

test("the ranking lists all 32 members and switches measure", async ({ page }) => {
  await page.goto("/deep-dives/defense/?lang=en&code=CZE", { waitUntil: "networkidle" });
  const groups = page.locator("#defense-comparison-chart .defense-rank-group");
  await expect(groups).toHaveCount(2);
  await expect(groups.first().locator(".defense-rank-row")).toHaveCount(32);
  await expect(groups.nth(1).locator(".defense-rank-row")).toHaveCount(6);
  await expect(groups.first().locator(".defense-rank-row").first()).toContainText("Poland");
  await expect(page.locator(".defense-target-tick")).toHaveCount(38);
  const marker = groups.first().locator(".defense-target-tick").first();
  const cap = 6;
  expect(await marker.evaluate(element => parseFloat(element.style.left))).toBeCloseTo(2 / cap * 100);
  await expect(page.locator("#comparison-note")).toContainText("historical 2% of GDP benchmark");

  await page.locator("#ranking-modes button", { hasText: "Dollars" }).click();
  await expect(groups.first().locator(".defense-rank-row").first()).toContainText("United States");
  await expect(groups.first().locator(".defense-rank-row").first().locator("strong")).toHaveText("$954bn");
  // A GDP-share marker is meaningless against a dollar axis.
  await expect(page.locator(".defense-target-tick")).toHaveCount(0);
});

test("the trajectory hides Ukraine on the share axis and restores it on demand", async ({ page }) => {
  await page.goto("/deep-dives/defense/?lang=en&code=CZE", { waitUntil: "networkidle" });
  await expect(page.locator(".traj-key")).toHaveCount(6);
  await expect(page.locator(".traj-key", { hasText: "Ukraine" })).toHaveAttribute("aria-pressed", "true");

  await page.locator("#trajectory-modes button", { hasText: "% of GDP" }).click();
  await expect(page.locator(".traj-key", { hasText: "Ukraine" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#trajectory-note")).toContainText("Ukraine");

  await page.locator(".traj-key", { hasText: "Ukraine" }).click();
  await expect(page.locator(".traj-key", { hasText: "Ukraine" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".defense-trajectory-svg .traj-line")).toHaveCount(6);
});

test("countries without a downloaded budget keep the international measures", async ({ page }) => {
  await page.goto("/deep-dives/defense/?lang=en&code=RUS", { waitUntil: "networkidle" });
  await expect(page.locator("#detail-country-name")).toHaveText("Russia");
  await expect(page.locator("#budget-lines")).toBeHidden();
  await expect(page.locator("#defense-kpis article")).toHaveCount(4);
  await expect(page.locator("#detail-scope")).toContainText("No machine-readable budget source");

  await page.goto("/deep-dives/defense/?lang=en&code=CZE", { waitUntil: "networkidle" });
  await expect(page.locator("#budget-lines")).toBeVisible();
  await expect(page.locator("#defense-kpis article")).toHaveCount(6);
  await expect(page.locator("#defense-lines-body tr")).not.toHaveCount(0);
});

test("the Czech page speaks Czech end to end", async ({ page }) => {
  await page.goto("/deep-dives/defense/?lang=cs&code=CZE", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("obranu");
  await expect(page.locator("#blocks h2")).toHaveText("Jeden blok je jedna miliarda dolarů");
  await expect(page.locator(".defense-bloc figcaption strong")).toHaveText(["Všichni členové NATO", "Ukrajina", "Rusko", "Čína"]);
  await expect(page.locator(".defense-bloc").first().locator("figcaption span")).toContainText("mld.");
  await expect(page.locator("#ranking-modes button").first()).toHaveText("% HDP");
});

test("the closing chart splits the alliance budget between the US and the rest", async ({ page }) => {
  await page.goto("/deep-dives/defense/?lang=en&code=CZE", { waitUntil: "networkidle" });
  const section = page.locator("#us-share");
  await expect(section).toHaveCount(1);
  await expect(page.locator("main > section:has(.defense-chart-card)").last()).toHaveAttribute("id", "us-share");
  await expect(page.locator("#us-share + #method")).toHaveCount(1);
  await expect(section.locator(".share-area.us")).toHaveCount(1);
  await expect(section.locator(".share-area.others")).toHaveCount(1);
  await expect(section.locator(".share-key")).toHaveText([/United States/, /Other members/]);
  await expect(section.locator("#share-meta div").first()).toContainText("US share · 2025");

  const svg = section.locator("svg");
  await svg.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const box = await svg.boundingBox();
  await svg.hover({ position: { x: box.width / 2, y: box.height / 2 } });
  const tooltip = page.locator("#defense-tooltip");
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText("United States");
  await expect(tooltip).toContainText("NATO");
});

test("every bloc stands on the same floor with its caption rule in line", async ({ page }) => {
  await page.goto("/deep-dives/defense/?lang=en&code=CZE", { waitUntil: "networkidle" });
  const floors = await page.locator("#defense-blocks svg").evaluateAll(
    (nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().bottom)));
  expect(new Set(floors).size).toBe(1);
  const rules = await page.locator("#defense-blocks figcaption").evaluateAll(
    (nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().top)));
  expect(new Set(rules).size).toBe(1);
  // Blocks stack upward: the last column of a bloc is the one that is short at the top.
  const overflows = await page.locator("#defense-blocks").evaluate(
    (node) => node.scrollWidth > node.clientWidth + 2);
  expect(overflows).toBe(false);
});
