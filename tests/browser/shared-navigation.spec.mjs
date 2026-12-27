import { test, expect } from '@playwright/test';

// Always part of the fast preflight, before expensive published-data hydration.
test('shared navigation exposes the same primary destinations on narrow and wide screens', async ({ page }) => {
  await page.goto('/stories/?lang=en');
  for (const width of [390, 1200, 1440]) {
    await page.setViewportSize({width,height:900});
    const nav=page.locator('.global-nav');
    await expect(nav).toContainText('Stories');
    const items=await nav.locator(':scope > a, :scope > details > summary').allTextContents();
    expect(items.map(item=>item.replace(/\s+/g,''))).toEqual(['Country⌄','Municipalities⌄','Compare','Map','Reports⌄','Stories','Coverage','About']);
    // Every destination fits onscreen without having to discover a sideways rail.
    for (const item of await nav.locator(':scope > a, :scope > details > summary').all()) {
      const box = await item.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});

test('country menus fit the viewport, filter countries and return keyboard focus', async ({ page }) => {
  await page.goto('/deep-dives/?lang=en');
  for (const width of [390, 1280]) {
    await page.setViewportSize({width,height:720});
    const menu = page.locator('.country-menu:not(.municipality-menu)');
    const summary = menu.locator('summary');
    await summary.click();
    const search = menu.locator('input[type="search"]');
    await search.fill('Czechia');
    await expect(menu.locator('a[data-country-code]:visible')).toHaveCount(1);
    await expect(menu.locator('a[data-country-code="CZE"]')).toBeVisible();
    // The full country list loads on first open and re-renders the open menu; measure
    // the settled panel rather than one replaced between two calls (flaky under load).
    await expect.poll(async () => {
      const box = await menu.locator('.country-menu-panel').boundingBox();
      return box ? {left: box.x >= 0, right: box.x + box.width <= width, bottom: box.y + box.height <= 720} : null;
    }).toEqual({left: true, right: true, bottom: true});
    await search.press('Escape');
    await expect(search).toHaveValue('');
    await search.press('Escape');
    await expect(menu).not.toHaveAttribute('open', '');
    await expect(summary).toBeFocused();
  }
  await expect(page.locator('.reports-menu-all')).toHaveAttribute('aria-current', 'page');
});

test('both directories group every link once, lead North America with the US and flatten search', async ({page}) => {
  for (const [lang, width] of [['en',1280], ['cs',390]]) {
    await page.setViewportSize({width,height:720});
    await page.goto('/deep-dives/?lang=' + lang);
    for (const section of ['cities','country']) {
      const menu = page.locator(`[data-global-nav="${section}"]`);
      await menu.locator('summary').click();
      const groups = menu.locator('[data-continent]');
      const expected = section === 'cities' ? 4 : 6;
      await expect(groups).toHaveCount(expected);
      await expect(menu.locator('[data-continent="north"] h3')).toContainText(lang === 'en' ? 'North America' : 'Severní Amerika');
      await expect(menu.locator('[data-continent="north"] a').first()).toHaveAttribute('data-country-code','USA');
      const codes = await menu.locator('a[data-country-code]').evaluateAll(links => links.map(link => link.dataset.countryCode));
      expect(new Set(codes).size).toBe(codes.length);
      expect(await menu.locator('.country-menu-panel').evaluate(panel => panel.scrollWidth <= panel.clientWidth)).toBe(true);
      for (const group of await groups.all()) {
        const names = await group.locator('a > span:first-of-type').allTextContents();
        await expect(group.locator('h3 span')).toHaveText(String(names.length));
        if (await group.getAttribute('data-continent') === 'north') names.shift();
        expect(names).toEqual([...names].sort(new Intl.Collator(lang).compare));
      }
      const search = menu.locator('input');
      await search.fill(lang === 'cs' ? 'cesko' : 'Czechia');
      await expect(groups).toHaveCount(0);
      await expect(menu.locator('a[data-country-code]')).toHaveCount(1);
      await expect(menu.locator('a[data-country-code="CZE"]')).toBeVisible();
      await search.fill('no-matching-country');
      await expect(menu.locator('.country-menu-empty')).toBeVisible();
      await search.press('Escape');
      await expect(groups).toHaveCount(expected);
      await expect(menu.locator('a[data-country-code]')).toHaveCount(codes.length);
      await search.press('Escape');
      await expect(menu.locator('summary')).toBeFocused();
    }
  }
});
