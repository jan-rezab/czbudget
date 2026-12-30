import { expect, test } from "@playwright/test";

// The expected figures follow the published file, which the OECD revises.
async function published(page) {
  const { countries } = await (await page.request.get("/data/countries/profiles/oecd-key-metrics.v2.json")).json();
  const rows = Object.entries(countries).filter(([, c]) => c.distribution?.market_gini && c.distribution?.disposable_gini)
    .map(([code, { distribution: d }]) => ({ code, before: d.market_gini.value, after: d.disposable_gini.value, fall: ((1 - d.disposable_gini.value / d.market_gini.value) * 100).toFixed(0) }));
  return { countries, rows, row: code => rows.find(row => row.code === code) };
}

test("redistribution report states the finding and draws every country", async ({ page }) => {
  const { countries, rows, row } = await published(page);
  const czechia = row("CZE");
  const response = await page.goto("/deep-dives/redistribution/?code=CZE&lang=en", { waitUntil: "networkidle" });
  expect(response?.ok()).toBeTruthy();
  await expect(page).toHaveTitle("Taxes, transfers and income inequality — Public Spending Data");
  await expect(page.locator("h1")).toHaveText(`Income inequality in Czechia is ${czechia.fall}% lower after taxes and transfers`);

  const chart = page.locator("[data-redistribution-chart]");
  await expect(chart.locator(".rd-row")).toHaveCount(15);
  const selected = chart.locator(".rd-row.is-selected");
  await expect(selected).toHaveCount(1);
  await expect(selected).toContainText(czechia.before.toFixed(3));
  await expect(selected).toContainText(czechia.after.toFixed(3));
  await expect(selected).toContainText(`${czechia.fall}%`);

  await expect(chart.locator(".rd-scale")).toContainText("0 = everyone has the same, 1 = one person has it all");

  // Largest reduction first, then most equal after taxes.
  const falls = (await chart.locator(".rd-row strong").allTextContents()).map(parseFloat);
  expect(falls).toEqual([...falls].sort((a, b) => b - a));
  await chart.getByRole("button", { name: "Most equal after taxes" }).click();
  const after = (await chart.locator(".is-left b").allTextContents()).map(Number);
  expect(after).toEqual([...after].sort((a, b) => a - b));

  await chart.getByRole("button", { name: `Show all ${rows.length} countries` }).click();
  await expect(chart.locator(".rd-row")).toHaveCount(rows.length);
  await chart.locator('[data-action="table"]').click();
  await expect(chart.locator(".psd-chart-table tbody tr")).toHaveCount(rows.length);

  // Income before tax is not recorded the same way in these countries, so their fall is not ranked.
  for (const code of ["MEX", "TUR", "CRI"]) await expect(chart.locator(`[data-country="${code}"] strong`)).toHaveText("*");
  await expect(chart.locator("figcaption")).toContainText("We do not compare the fall");

  // The picture: the average gap between two people is twice the Gini coefficient.
  await expect(page.locator("[data-redistribution-picture-lead]")).toContainText(`differ by ${Math.round(czechia.before * 200)} on average. After taxes and transfers they differ by ${Math.round(czechia.after * 200)}.`);
  await expect(page.locator(".rd-pairs > li")).toHaveCount(4);
  await expect(page.locator("#gini")).toContainText("Pensions and the size of the fall");

  const poverty = page.locator("#poverty");
  await expect(poverty.locator("h2")).toHaveText(`Relative poverty in Czechia is ${countries.CZE.distribution.poverty_rate.value.toFixed(1)}%`);
  await expect(poverty.locator(".rd-row.is-selected")).toHaveCount(1);
  await expect(page.locator("#sources")).toContainText("below 50% of their country’s median");

  // Spending is context: folded until asked for, and opened by its own section link.
  const spending = page.locator("[data-redistribution-social]");
  await expect(page.locator("#social h2")).toHaveText(`Social spending in Czechia is ${countries.CZE.social.total.value.toFixed(1)}% of GDP`);
  await expect(spending).toBeHidden();
  await page.locator('.deep-topic-rail a[href="#social"]').click();
  await expect(spending).toBeVisible();
  await expect(spending.locator(".rd-programmes li")).toHaveCount(7);
  await expect(spending).toContainText("Share of GDP, ");
});

test("redistribution rows select a country and countries without data say so", async ({ page }) => {
  const { row } = await published(page);
  await page.goto("/deep-dives/redistribution/?code=CZE&lang=en", { waitUntil: "networkidle" });
  const chart = page.locator("[data-redistribution-chart]");
  await chart.locator('[data-country="USA"]').click();
  await expect(page.locator("h1")).toHaveText(`Income inequality in the United States is ${row("USA").fall}% lower after taxes and transfers`);
  await expect(page.locator("#deep-dive-country")).toHaveValue("USA");
  await expect(page).toHaveURL(/code=USA/);
  await expect(chart.locator('[data-country="USA"]')).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(chart.locator('[data-country="USA"]')).not.toBeFocused();
  await expect(chart.locator(".rd-row:focus")).toHaveCount(1);

  await expect(page.locator('#deep-dive-country option[value="UKR"]')).toHaveText("Ukraine (no inequality data)");
  await page.locator("#deep-dive-country").selectOption("UKR");
  await expect(page.locator("h1")).toHaveText("No OECD income inequality figures for Ukraine");
  await expect(chart.locator(".rd-row")).toHaveCount(15);
  await expect(page.locator(".rd-pairs > li")).toHaveCount(2);

  await page.locator("#deep-dive-country").selectOption("MEX");
  await expect(page.locator("h1")).toHaveText(/^Income inequality in Mexico after taxes and transfers is 0\.\d{3} on a scale from 0 to 1$/);
  await expect(page.locator(".rd-pairs > li")).toHaveCount(3);
});

test("redistribution report is available in Czech", async ({ page }) => {
  const { row } = await published(page);
  await page.goto("/deep-dives/redistribution/?code=CZE&lang=cs", { waitUntil: "networkidle" });
  await expect(page).toHaveTitle("Daně, transfery a příjmová nerovnost — Public Spending Data");
  await expect(page.locator("h1")).toHaveText(`Česko: příjmová nerovnost je po daních a transferech o ${row("CZE").fall.replace(".", ",")} % nižší`);
  await page.locator("#social summary").click();
  await expect(page.locator("#social h2")).toContainText("% HDP");
  await expect(page.locator("[data-redistribution-social]")).toContainText("Podíl na HDP");
  await expect(page.locator("#gini")).toContainText("vezměme náhodně dva lidi");
  await expect(page.locator("#sources")).toContainText("pod 50 % mediánu");
});

test("redistribution section bar stays clear of the header on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/deep-dives/redistribution/?code=CZE&lang=en", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
  const header = await page.locator("psd-site-header .site-header").boundingBox();
  const rail = await page.locator(".deep-topic-rail").boundingBox();
  expect(rail.y).toBeGreaterThanOrEqual(header.y + header.height - 2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
