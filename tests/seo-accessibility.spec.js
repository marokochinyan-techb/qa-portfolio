const { test, expect } = require('@playwright/test');

/**
 * SEO and accessibility checks.
 *
 * These were written after a manual pass over the live site turned up two
 * real defects, both reproduced below as failing-by-design assertions:
 *   BUG-001  the homepage renders two <h1> elements
 *   BUG-002  several homepage images have no alt attribute
 * See BUGS.md for the written reports.
 */

const PAGES = ['/', '/event-list', '/about-us', '/contact'];

test.describe('SEO basics', () => {
  for (const path of PAGES) {
    test(`${path} has a meta description`, async ({ page }) => {
      await page.goto(path);
      const description = await page
        .locator('meta[name="description"]')
        .getAttribute('content');

      expect(description, `${path} should have a meta description`).toBeTruthy();
      expect(description.length, 'description should be substantive').toBeGreaterThan(50);
    });
  }

  test('page titles are unique across the main pages', async ({ page }) => {
    const titles = [];
    for (const path of PAGES) {
      await page.goto(path);
      titles.push(await page.title());
    }
    expect(new Set(titles).size, 'each page needs its own title').toBe(titles.length);
  });

  // BUG-001: currently fails on the live site.
  test('homepage has exactly one h1', async ({ page }) => {
    await page.goto('/');
    const count = await page.locator('h1').count();
    expect(count, 'a page should have exactly one h1 for SEO and screen readers').toBe(1);
  });
});

test.describe('Accessibility basics', () => {
  // BUG-002: currently fails on the live site.
  test('every homepage image has an alt attribute', async ({ page }) => {
    await page.goto('/');

    const missing = await page.locator('img').evaluateAll((images) =>
      images
        .filter((img) => !img.getAttribute('alt'))
        .map((img) => img.getAttribute('src') || '(no src)')
    );

    expect(
      missing,
      `images without alt text are invisible to screen readers:\n${missing.join('\n')}`
    ).toEqual([]);
  });

  test('page declares a language', async ({ page }) => {
    await page.goto('/');
    const lang = await page.locator('html').getAttribute('lang');
    expect(lang, 'html element should declare a lang attribute').toBeTruthy();
  });

  test('keyboard focus reaches a link from the top of the page', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const tag = await page.evaluate(() => document.activeElement.tagName);
    expect(['A', 'BUTTON', 'INPUT']).toContain(tag);
  });
});
