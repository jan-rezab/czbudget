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
    await expect(page.locator("#blocks-source-break")).toBeVisible();
    await expect(page.locator(".defense-year-tick.outlook")).toHaveCount(1);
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
  await expect(page.locator(".defense-goal-tick")).toHaveCount(38);
  const marker = groups.first().locator(".defense-target-tick").first();
  const cap = 6;
  expect(await marker.evaluate(element => parseFloat(element.style.left))).toBeCloseTo(2 / cap * 100);
  expect(await groups.first().locator(".defense-goal-tick").first().evaluate(element => parseFloat(element.style.left))).toBeCloseTo(3.5 / cap * 100);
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
  await expect(page.locator('.deep-topic-rail a[href="#budget-lines"]')).toBeHidden();
  await expect(page.locator("#blocks-source-break")).toBeHidden();   // no 2026 release, no break
  await expect(page.locator("#defense-kpis article")).toHaveCount(4);
  await expect(page.locator("#detail-scope")).toContainText("No machine-readable budget source");

  await page.goto("/deep-dives/defense/?lang=en&code=CZE", { waitUntil: "networkidle" });
  await expect(page.locator("#budget-lines")).toBeVisible();
  await expect(page.locator('.deep-topic-rail a[href="#budget-lines"]')).toBeVisible();
  await expect(page.locator("#defense-kpis article")).toHaveCount(6);
  await expect(page.locator("#defense-lines-body tr")).not.toHaveCount(0);
});

test("the Czech page speaks Czech end to end", async ({ page }) => {
  await page.goto("/deep-dives/defense/?lang=cs&code=CZE", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("obranu");
  await expect(page.locator("#blocks h2")).toHaveText(/Dnešní\sčlenové\sNATO\svydali\sv\sroce\s2025\sna\sarmádu\s1\s581\smld\.\s\$,\sz\stoho\sSpojené\sstáty\s954\smld\.\s\$/);
  await expect(page.locator("#blocks header p")).toContainText("Každý čtvereček je jedna miliarda dolarů");
  await expect(page.locator(".defense-bloc figcaption strong")).toHaveText(["Všichni členové NATO", "Ukrajina", "Rusko", "Čína"]);
  await expect(page.locator(".defense-bloc").first().locator("figcaption span")).toContainText("mld.");
  await expect(page.locator("#ranking-modes button").first()).toHaveText("% HDP");
});

test("the share chart splits the alliance budget between the US and the rest", async ({ page }) => {
  await page.goto("/deep-dives/defense/?lang=en&code=CZE", { waitUntil: "networkidle" });
  const section = page.locator("#us-share");
  await expect(section).toHaveCount(1);
  // The split of the alliance total follows the blocks that draw the same total; the method closes the page.
  expect(await page.locator("main > section").evaluateAll(nodes => nodes.map(node => node.id)))
    .toEqual(["overview", "blocks", "nato-over-time", "us-share", "ranking", "trajectory", "country-detail", "budget-lines", "method"]);
  await expect(page.locator("#share-title")).toHaveText("The United States made up 60.4% of NATO members' military spending in 2025, down from 66.3% in 2024");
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

test("axis labels sit on whole values and budget totals are printed in billions", async ({ page }) => {
  for (const [code, axis, total, unit] of [
    ["USA", ["0%", "2%", "4%", "6%"], "966.4", "USD bn"],
    ["POL", ["0%", "1%", "2%", "3%", "4%", "5%"], "109.2", "PLN bn"],
    ["JPN", ["0%", "1%", "2%", "3%", "4%"], "9,920", "JPY bn"],
  ]) {
    await page.goto(`/deep-dives/defense/?lang=en&code=${code}`, { waitUntil: "networkidle" });
    await expect(page.locator('#defense-trend text[text-anchor="end"]:not(.trend-value)')).toHaveText(axis);
    await expect(page.locator("#defense-kpis article").nth(4)).toContainText(total);
    await expect(page.locator("#defense-kpis article").nth(4)).toContainText(unit);
  }
});

const goalOutlook = {
  schema_version: "defense-outlook.v1",
  year: 2026,
  aggregates: { nato_total: { current_usd: 1550000, gdp_share: 3.1 }, nato_europe_canada: { current_usd: 545000, gdp_share: 2.8 } },
  countries: {
    USA: { measures: { current_usd: 1005000, gdp_share: 3.2, per_capita: 2950 }, status: "nato_estimate", sources: [{ title: "NATO", url: "https://example.com/nato" }] },
    GRC: { measures: { current_usd: 11000, gdp_share: 3.5, per_capita: 1050 }, status: "nato_estimate" },
    ALB: { measures: { current_usd: 700, gdp_share: 1.99, per_capita: 290 }, status: "nato_estimate" },
  },
};

test("headings count and total from the loaded data", async ({ page }) => {
  await page.goto("/deep-dives/defense/?lang=en&code=CZE", { waitUntil: "networkidle" });
  await expect(page.locator("#ranking-title")).toHaveText("In 2025, 22 of 32 of today's NATO members spent at least 2% of GDP on the military");

  await page.route("**/data/defense-outlook.v1.json", route => route.fulfill({ json: goalOutlook }));
  await page.reload({ waitUntil: "networkidle" });
  // Greece sits exactly on the goal and counts; Albania at 1.99% does not reach 2%.
  await expect(page.locator("#ranking-title")).toHaveText("21 of 32 NATO members spend at least 2% of GDP on defense in 2026; 3 reach 3.5%");
  await expect(page.locator("#blocks-title")).toHaveText("NATO members spend $1,550bn on defense in 2026, $1,005bn of it by the United States");
  await expect(page.locator("#share-note")).toContainText("64.8% for 2026");
  await expect(page.locator(".defense-rank-row.nato.below")).toHaveCount(11);
  await setYear(page, 2014);
  await expect(page.locator("#ranking-title")).toHaveText("In 2014, 3 of 32 of today's NATO members spent at least 2% of GDP on the military");
});

test("every chart names its prices and source", async ({ page }) => {
  await page.route("**/data/defense-outlook.v1.json", route => route.fulfill({ json: goalOutlook }));
  await page.goto("/deep-dives/defense/?lang=en&code=USA", { waitUntil: "networkidle" });
  await expect(page.locator("#blocks-basis")).toContainText("Current 2026 dollars");
  await expect(page.locator("#share-basis")).toContainText("Current dollars");
  await expect(page.locator("#trajectory-basis")).toContainText("Constant 2024 dollars");
  const basis = page.locator("#ranking-basis");
  await page.locator("#ranking-modes button", { hasText: "Dollars" }).click();
  await expect(basis).toContainText("Current 2026 dollars at market exchange rates");
  await expect(page.locator("#ranking-lines")).toBeHidden();
  await page.locator("#ranking-modes button", { hasText: "Per person" }).click();
  await expect(basis).toContainText("values with * are in constant 2024 dollars");
  await setYear(page, 2020);
  await expect(basis).toContainText("Constant 2024 dollars per person");
  await expect(page.locator("#series-table tbody tr")).toHaveCount(5);
});

test("the ranking explains both lines and answers for the chosen country", async ({ page }) => {
  await page.route("**/data/defense-outlook.v1.json", route => route.fulfill({ json: goalOutlook }));
  await page.goto("/deep-dives/defense/?lang=en&code=USA", { waitUntil: "networkidle" });
  await expect(page.locator("#ranking-lines")).toContainText("A guideline since 2006");
  await expect(page.locator("#ranking-lines")).toContainText("The Hague in June 2025");
  const answer = page.locator("#ranking-answer");
  await expect(answer).toContainText("United States, 2026: 3.20% of GDP, $1,005bn, $2,950 per person. That is 0.30 percentage points below the 2035 goal of 3.5%.");
  await page.locator('.defense-rank-row[data-code="GRC"]').click();
  await expect(answer).toContainText("exactly the 2035 goal");
  await page.locator('.defense-rank-row[data-code="RUS"]').click();
  await expect(answer).toContainText("outside NATO");
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#ranking-csv").click()]);
  expect(download.suggestedFilename()).toBe("defense-spending-2026.csv");
  const { readFile } = await import("node:fs/promises");
  const csv = (await readFile(await download.path(), "utf8")).split("\n");
  expect(csv).toHaveLength(1 + 38 * 4);
  expect(csv).toContain('"USA","United States","1","per_capita","USD per person, current prices","2950","2026","https://example.com/nato"');
  expect(csv.find(line => line.startsWith('"CZE"') && line.includes("per_capita"))).toContain("constant 2024 prices");
});

test("the phone ranking folds and opens, and charts fit the screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/deep-dives/defense/?lang=cs&code=CZE", { waitUntil: "networkidle" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await expect(page.locator('.defense-rank-row[data-code="CZE"]')).toBeVisible();
  const visible = page.locator(".defense-rank-row.nato:visible");
  expect(await visible.count()).toBeLessThan(12);
  await page.locator("#ranking-more").click();
  await expect(visible).toHaveCount(32);
  await expect(page.locator("#ranking-more")).toHaveAttribute("aria-expanded", "true");
  // No axis label is cut off at the left edge of its drawing.
  for (const chart of ["#defense-trajectory svg", "#defense-share svg", "#defense-trend svg"])
    expect(await page.locator(chart).evaluate(svg => Math.min(...[...svg.querySelectorAll("text")].map(node => node.getBBox().x)))).toBeGreaterThanOrEqual(0);
});

test("time charts read by arrow keys and close with Escape", async ({ page }) => {
  await page.goto("/deep-dives/defense/?lang=en&code=USA", { waitUntil: "networkidle" });
  const tooltip = page.locator("#defense-tooltip");
  for (const chart of ["#defense-trajectory svg", "#defense-share svg"]) {
    await page.locator(chart).scrollIntoViewIfNeeded();
    await page.locator(chart).focus();
    await page.waitForTimeout(500);
    await page.keyboard.press("ArrowLeft");
    await expect(tooltip.locator(".tip-head")).toContainText("2024");
    await page.keyboard.press("Escape");
    await expect(tooltip).toBeHidden();
  }
});

test("the budget is grouped before its lines are listed", async ({ page }) => {
  await page.goto("/deep-dives/defense/?lang=en&code=USA", { waitUntil: "networkidle" });
  const groups = page.locator(".defense-budget-row");
  await expect(groups).toHaveCount(7);
  await expect(groups.first()).toContainText("Operation and maintenance");
  await expect(groups.first()).toContainText("345.9 USD bn");
  const shares = await groups.locator("em").allTextContents();
  expect(shares.reduce((sum, text) => sum + parseFloat(text), 0)).toBeCloseTo(100, 0);
  await expect(page.locator("#lines-details")).not.toHaveAttribute("open", "");
  await groups.nth(2).click();
  await expect(page.locator("#lines-details")).toHaveAttribute("open", "");
  await expect(page.locator("#line-count")).toHaveText("45 / 266");

  // Germany's total carries the special fund, so the note must say so.
  await page.goto("/deep-dives/defense/?lang=en&code=DEU", { waitUntil: "networkidle" });
  await expect(page.locator("#coverage-note")).toContainText("special fund for the Bundeswehr (25.5 EUR bn)");
  // One line in the source is a sentence, not a table with a search box.
  await page.goto("/deep-dives/defense/?lang=en&code=POL", { waitUntil: "networkidle" });
  await expect(page.locator("#budget-groups")).toContainText("Obrona narodowa (National defence), 109.2 PLN bn");
  await expect(page.locator("#lines-details")).toBeHidden();
});

test("the NATO circle gives every member its share of the year, back to 1990", async ({ page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/deep-dives/defense/?lang=en&code=CZE", { waitUntil: "networkidle" });
  const section = page.locator("#nato-over-time");
  const pick = year => section.locator("#nato-year").evaluate((input, value) => {
    input.value = String(value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, year);
  await expect(section.locator("#nato-title")).toHaveText("In 2025, Europe and Canada made up 39.6% of military spending by today's NATO members, the United States 60.4%");
  await expect(section.locator("#nato-joined button")).toHaveCount(7);
  await expect(section.locator("#nato-table-body tr")).toHaveCount(31);
  await pick(1990);
  await expect(section.locator("#nato-title")).toContainText("the United States 61.4%");
  await expect(section.locator("#nato-meta div").last()).toContainText("16");
  await expect(section.locator("#nato-note")).toContainText("No figure for 1990: ");
  await expect(section.locator("#nato-later-key")).toBeVisible();
  await page.waitForTimeout(700);
  // The drawn area of a field is its share of the total, for the large and the small alike.
  const shares = await section.evaluate(node => {
    const area = id => {
      const points = node.querySelector(`.nato-field[data-id="${id}"]`).getAttribute("d").slice(1, -1).split("L").map(pair => pair.split(",").map(Number));
      return Math.abs(points.reduce((sum, [x, y], index) => { const [a, b] = points[(index + 1) % points.length]; return sum + x * b - a * y; }, 0)) / 2;
    };
    const radius = Number(node.querySelector(".nato-rim").getAttribute("r"));
    return Object.fromEntries(["USA", "DEU", "FRA", "GRC"].map(id => [id, area(id) / (Math.PI * radius * radius) * 100]));
  });
  const row = name => section.locator("#nato-table-body tr", { hasText: name }).locator("td").nth(2).textContent();
  for (const [code, name] of [["USA", "United States"], ["DEU", "Germany"], ["FRA", "France"], ["GRC", "Greece"]]) {
    expect(Math.abs(shares[code] - Number.parseFloat(await row(name)))).toBeLessThan(.3);
  }
  await section.locator("#nato-joined button", { hasText: "2004" }).click();
  await expect(section.locator("#nato-year-value")).toHaveText("2004");
  await expect(section.locator("#nato-meta div").last()).toContainText("26");
  await section.locator(".nato-circle-svg").press("ArrowRight");
  await expect(page.locator("#defense-tooltip")).toContainText("United States");
  await section.locator(".nato-circle-svg").press("ArrowRight");
  await section.locator(".nato-circle-svg").press("Enter");
  await expect(page).toHaveURL(/code=GBR/);
  expect(errors).toEqual([]);
});

test("the NATO circle fits a phone and speaks Czech", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/deep-dives/defense/?lang=cs&code=CZE", { waitUntil: "networkidle" });
  await expect(page.locator("#nato-title")).toHaveText("V roce 2025 tvořily Evropa a Kanada 39,6\u00a0% vojenských výdajů dnešních členů NATO, Spojené státy 60,4\u00a0%");
  const fit = await page.evaluate(() => {
    const circle = document.querySelector(".nato-circle-svg").getBoundingClientRect();
    return { page: document.documentElement.scrollWidth, left: circle.left, right: circle.right };
  });
  expect(fit.page).toBe(390);
  expect(fit.left).toBeGreaterThanOrEqual(0);
  expect(fit.right).toBeLessThanOrEqual(390);
});
