import { expect, test } from "@playwright/test";

test("the 2027 planner reconciles scenario choices and restores the proposal", async ({ page }) => {
  const response = await page.goto("/deep-dives/budget-planner/?lang=en", { waitUntil:"networkidle" });
  expect(response?.ok()).toBeTruthy();
  await expect(page.locator("h1")).toHaveText("2027 budget planner: close the CZK 389bn gap");
  // Tiles on wide screens, a ranked list on phones: either way all 26 areas can be chosen.
  await expect(page.locator("[data-budget-item]").first()).toBeVisible();
  if (await page.locator(".budget-rank-all").count()) await page.locator(".budget-rank-all").click();
  await expect(page.locator("[data-budget-item]")).toHaveCount(26);
  await expect(page.locator("#scenario-deficit")).toHaveText("CZK 389.0bn");

  await page.locator('[data-budget-item="22"]').click();
  await expect(page.locator("#editor-title")).toHaveText("Transport");
  await page.locator("#budget-adjustment-number").fill("20");
  await page.locator("#budget-adjustment-number").blur();
  await expect(page.locator("#scenario-deficit")).toHaveText("CZK 409.0bn");
  await expect(page.locator("#change-count")).toHaveText("1");
  await expect(page).toHaveURL(/plan=22%3A20/);

  await page.locator("#revenue-adjustment-number").fill("30");
  await page.locator("#revenue-adjustment-number").blur();
  await expect(page.locator("#scenario-deficit")).toHaveText("CZK 379.0bn");
  await expect(page.locator("#change-count")).toHaveText("2");

  await page.locator("#reset-scenario").click();
  await expect(page.locator("#scenario-deficit")).toHaveText("CZK 389.0bn");
  await expect(page.locator("#change-count")).toHaveText("0");
  await expect(page).not.toHaveURL(/(?:plan|rev)=/);
});

test("the planner does not overflow a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width:390, height:844 });
  await page.goto("/deep-dives/budget-planner/?lang=en", { waitUntil:"networkidle" });
  const widths = await page.evaluate(() => ({ viewport:document.documentElement.clientWidth, document:document.documentElement.scrollWidth }));
  expect(widths.document).toBe(widths.viewport);
  await expect(page.locator("#budget-adjustment-number")).toBeVisible();

  // The result stays under the shared header while the rows scroll.
  const row = page.locator('[data-lab-row="63"]');
  await row.scrollIntoViewIfNeeded();
  await row.locator('[data-step="5"]').click();
  await expect(page.locator(".budget-lab-controls .budget-lab-bar")).toBeInViewport();
  await expect(page.locator('.budget-lab-controls [data-bar="deficit"]')).toHaveText("CZK 394.0bn");

  // Areas are a named list on a phone; choosing one brings up its editor and the result.
  await expect(page.locator(".budget-rank-row")).toHaveCount(10);
  await page.locator(".budget-rank-all").click();
  await expect(page.locator(".budget-rank-row")).toHaveCount(26);
  await page.locator('.budget-rank-row[data-budget-item="51"]').click();
  await expect(page.locator("#editor-title")).toHaveText("Defence");
  await expect(page.locator("#editor-title")).toBeInViewport();
  await expect(page.locator(".budget-side .budget-lab-bar")).toBeInViewport();
});

test("the first screen turns each billion into one block", async ({ page }) => {
  await page.setViewportSize({ width:1440, height:900 });
  await page.goto("/deep-dives/budget-planner/?lang=en", { waitUntil:"networkidle" });
  const blocks = page.locator("#lab-blocks");
  const step = (id, amount) => page.locator(`[data-lab-row="${id}"] [data-step="${amount}"]`);
  await expect(blocks.locator(".borrowed")).toHaveCount(389);
  await expect(step("51", 5)).toBeInViewport();

  await step("51", 5).click();
  await expect(blocks.locator(".added")).toHaveCount(5);
  await expect(page.locator("#lab-deficit")).toHaveText("CZK 394.0bn");
  await expect(page.locator("#scenario-deficit")).toHaveText("CZK 394.0bn");

  await step("22", -5).click();
  await step("22", -5).click();
  await expect(blocks.locator(".closed")).toHaveCount(5);
  await expect(blocks.locator(".added")).toHaveCount(0);

  await page.locator("#lab-all").click();
  await expect(page.locator("[data-lab-row]:visible")).toHaveCount(27);
  await page.locator("#lab-reset").click();
  await expect(blocks.locator(".borrowed")).toHaveCount(389);
});

test("an exact amount cannot more than double a function", async ({ page }) => {
  await page.goto("/deep-dives/budget-planner/?lang=en&item=51", { waitUntil:"networkidle" });
  await page.locator("#budget-adjustment-number").fill("5000");
  await page.locator("#budget-adjustment-number").blur();
  await expect(page.locator("#budget-adjustment-number")).toHaveValue("176.6");
  await expect(page.locator("#editor-facts")).toContainText("6.9% of spending");
});

for (const [lang, title, person, change] of [
  ["en", "Law already fixes 63% of spending", "CZK 35,636 per person", "CZK 458 more than the proposal"],
  ["cs", "63 % výdajů předem určuje zákon", "35 636 Kč na osobu", "458 Kč více než návrh"],
]) {
  test(`the planner explains scale, fixed spending and limits (${lang})`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.goto(`/deep-dives/budget-planner/?lang=${lang}`, { waitUntil:"networkidle" });
    await expect(page.locator("#lab-person")).toContainText(person);
    await page.locator('[data-lab-row="51"] [data-step="5"]').click();
    await expect(page.locator("#lab-person")).toContainText(change);

    await expect(page.locator("#fixed h2")).toHaveText(title);
    for (const [kind, count] of [["law", 63], ["committed", 19], ["other", 18]]) await expect(page.locator(`#fixed-blocks .${kind}`)).toHaveCount(count);
    await expect(page.locator("#stage-table tr").last()).toContainText(lang === "en" ? "386.0" : "386,0");
    await page.locator("#all-areas summary").click();
    await expect(page.locator("#budget-table-body tr")).toHaveCount(26);
    await expect(page.locator("#budget-table-foot tr")).toHaveCount(3);
    expect(errors).toEqual([]);
  });
}
