import { test, expect } from "@playwright/test";

const categories = ["social_security", "vat", "personal_income", "corporate_income", "excise", "property"];

test("revenue comparison ranks countries and keeps every bar on one scale", async ({ page, request }) => {
  const response = await request.get("/api/v1/revenue/current");
  expect(response.ok()).toBe(true);
  const data = await response.json();
  const codes = Object.keys(data.countries).filter(code => data.availability.countries[code]?.eligible === true);
  const reported = codes.flatMap(code => categories.map(key => data.countries[code].tax_detail[key])).filter(Number.isFinite);
  await page.goto("/deep-dives/revenue/?code=CZE&lang=en", { waitUntil: "domcontentloaded" });

  // The opening card states the largest tax with its value and draws exactly 100 blocks.
  await expect(page.locator("#revenue-split-card h3")).toContainText("Czechia: social contributions bring in");
  await expect(page.locator(".revenue-square i")).toHaveCount(100);
  await expect(page.locator("#revenue-split-card .revenue-bars li")).toHaveCount(8);
  await expect(page.locator("#revenue-split-card .is-selected")).toContainText("Czechia");

  await expect(page.locator("#revenue-comparison-body tr")).toHaveCount(codes.length);
  await expect(page.locator("#revenue-comparison-body .revenue-share")).toHaveCount(codes.length * categories.length);
  await expect(page.locator("#revenue-comparison-body tr.selected")).toContainText("Czechia");
  const cells = await page.locator("#revenue-comparison-body .revenue-share[data-share]").evaluateAll(nodes => nodes.map(node => [Number(node.dataset.share), Number.parseFloat(node.style.getPropertyValue("--share"))]));
  expect(cells).toHaveLength(reported.length);
  const max = Math.max(...reported);
  for (const [value, width] of cells) expect(Math.abs(width - value / max * 100)).toBeLessThan(.05);

  await page.locator("#revenue-all-figures > summary").click();
  const widths = await page.locator("#revenue-comparison-head th").evaluateAll(nodes => nodes.slice(2).map(node => Math.round(node.getBoundingClientRect().width)));
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);

  await page.locator('[data-revenue-tax="vat"]').click();
  await expect(page.locator('[data-revenue-tax="vat"]')).toBeFocused();
  await expect(page.locator("#revenue-ranking-card h3")).toContainText("VAT: Czechia,");
  await expect(page.locator("#revenue-ranking-card .is-selected")).toContainText("Czechia");
});

test("every country gets a truthful opening card in both languages", async ({ page, request }) => {
  const data = await (await request.get("/api/v1/revenue/current")).json();
  const codes = Object.keys(data.countries).filter(code => data.availability.countries[code]?.eligible === true);
  for (const lang of ["en", "cs"]) {
    await page.goto(`/deep-dives/revenue/?code=CZE&lang=${lang}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".revenue-square i")).toHaveCount(100);
    // Switch inside the page: one round trip covers every country.
    const seen = await page.evaluate(async list => {
      const select = document.querySelector(".deep-sticky-filter select"), rows = [];
      for (const code of list) {
        select.value = code;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        await new Promise(done => setTimeout(done, 0));
        rows.push({ code, selected: select.value, blocks: document.querySelectorAll(".revenue-square i").length, title: document.querySelector("#revenue-split-card h3").textContent, key: document.querySelector(".revenue-split-key").textContent, text: document.querySelector("main").textContent });
      }
      return rows;
    }, codes);
    expect(seen).toHaveLength(codes.length);
    expect(new Set(seen.map(row => row.title)).size).toBe(codes.length);
    for (const row of seen) {
      expect(row.selected).toBe(row.code);
      expect(row.blocks, row.code).toBe(100);
      expect(row.text, `${row.code} ${lang}`).not.toMatch(/NaN|undefined|[-\u2212]0[.,]0/);
      const complete = [...categories, "other"].every(key => Number.isFinite(data.countries[row.code].tax_detail[key]));
      if (!complete) expect(row.key, row.code).toContain(lang === "en" ? "Not broken down" : "Bez podrobného rozdělení");
    }
  }
});

test("first recipients and taxes after transfers stay apart and reconcile", async ({ page, request }) => {
  const data = await (await request.get("/api/v1/revenue/current")).json();
  await page.goto("/deep-dives/revenue/?code=CZE&lang=en", { waitUntil: "domcontentloaded" });
  const card = page.locator("#revenue-after-card");
  await expect(card).toBeVisible();
  // Transfers between levels only move money: both bars must add up to the same share.
  const totals = await card.locator(".revenue-stack-key").evaluateAll(nodes => nodes.map(node => [...node.querySelectorAll("strong")].reduce((sum, item) => sum + Number.parseFloat(item.textContent), 0)));
  expect(totals).toHaveLength(2);
  expect(Math.abs(totals[0] - totals[1])).toBeLessThan(.25);
  await expect(card).toContainText("the OECD assigns all Czech VAT to the state");
  await expect(page.locator("#revenue-payers-card tbody tr")).toHaveCount(6);

  // The United States has no published transfers: say so instead of showing a second bar.
  await page.locator(".deep-sticky-filter select").selectOption("USA", { force: true });
  await expect(card).toBeHidden();
  await expect(page.locator("#revenue-transfer-card")).toContainText("not who has the money after transfers");
  await expect(page.locator("#revenue-payers-card")).not.toContainText("VAT");

  const eligible = Object.keys(data.countries).filter(code => data.availability.countries[code]?.eligible === true);
  await page.locator("#revenue-coverage-years > summary").click();
  await expect(page.locator("#revenue-countries")).toContainText(`${eligible.length} countries are compared`);
  await expect(page.locator("#revenue-countries")).toContainText("Japan");
});

test("Czech line labels stay inside their card", async ({ page }) => {
  await page.goto("/deep-dives/revenue/?code=CZE&lang=cs", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#revenue-history-card svg text").first()).toBeVisible();
  await expect.poll(() => page.locator("#revenue-history-card").evaluate(card => Math.max(...[...card.querySelectorAll("svg text")].map(node => node.getBoundingClientRect().right)) - card.getBoundingClientRect().right)).toBeLessThan(0);
});
