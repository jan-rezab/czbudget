import { test, expect } from "@playwright/test";

// Faults that came from code every report shares, checked on reports that had them.
const SECTION_BARS = ["health", "eu-budget", "energy-trade", "migration", "education"];
const WIDTHS = [390, 768, 1440];

for (const slug of SECTION_BARS) {
  test(`${slug}: the sticky section bar sits directly under the header`, async ({ page }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/deep-dives/${slug}/?lang=cs`, { waitUntil: "load" });
      // Migration keeps its country, year and unit controls in the same bar as its section links.
      const rail = page.locator(slug === "migration" ? ".migration-bar" : ".deep-topic-rail");
      await expect(rail).toBeVisible();
      await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight * 0.45, behavior: "instant" }));
      await expect.poll(async () => {
        const [header, bar] = [await page.locator("psd-site-header .site-header").boundingBox(), await rail.boundingBox()];
        return Math.abs(bar.y - header.y - header.height);
      }, { message: `${width} px` }).toBeLessThanOrEqual(1);
    }
  });
}

for (const path of ["russia-trade", "economic-flows", "industry/diagnostics"]) {
  test(`${path}: the Czech page appears without a long blank and marks CS in the header`, async ({ page }) => {
    await page.goto(`/deep-dives/${path}/?lang=cs`, { waitUntil: "load" });
    await expect(page.locator("html")).not.toHaveAttribute("data-language-pending", /.+/, { timeout: 2000 });
    await expect(page.locator('psd-site-header .lang-switch [data-lang="cs"]')).toHaveClass(/active/);
  });
}

test("the data report button is a small, named touch target on a phone layout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/deep-dives/health/?lang=cs", { waitUntil: "load" });
  const button = page.getByRole("button", { name: "Nahlásit data" });
  await expect(button).toBeVisible();
  const box = await button.boundingBox();
  expect(box.width).toBe(44);
  expect(box.height).toBe(44);
});
