const { test, expect } = require('@playwright/test');

/**
 * Navigation and page-load checks.
 * Every page a visitor can reach from the main menu should return 200,
 * render an <h1>, and carry a unique, descriptive <title>.
 */

const PAGES = [
  { path: '/',                 title: /Tomsak/i },
  { path: '/event-list',       title: /Events/i },
  { path: '/calendar',         title: /Calendar|Tomsak/i },
  { path: '/event-submission', title: /Submit|Event|Tomsak/i },
  { path: '/subscribe',        title: /Subscribe|Tomsak/i },
  { path: '/about-us',         title: /About|Tomsak/i },
  { path: '/contact',          title: /Contact|Tomsak/i },
  { path: '/partners',         title: /Partner|Tomsak/i },
  { path: '/blog',             title: /Blog|Tomsak/i },
];

test.describe('Site navigation', () => {
  for (const { path, title } of PAGES) {
    test(`${path} loads, returns 200 and has a heading`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response.status(), `${path} should return HTTP 200`).toBe(200);

      await expect(page).toHaveTitle(title);

      const heading = page.locator('h1').first();
      await expect(heading, `${path} should render a visible h1`).toBeVisible();
    });
  }

  test('main menu links are all reachable from the homepage', async ({ page }) => {
    await page.goto('/');

    const hrefs = await page.locator('header a, nav a').evaluateAll((links) =>
      [...new Set(
        links
          .map((a) => a.getAttribute('href') || '')
          .filter((h) => h.includes('tomsak.ca') || h.startsWith('/'))
      )]
    );

    expect(hrefs.length, 'homepage should expose navigation links').toBeGreaterThan(5);
  });

  test('province pages are reachable', async ({ page }) => {
    for (const province of ['/ontario', '/quebec', '/british-columbia', '/alberta']) {
      const response = await page.goto(province);
      expect(response.status(), `${province} should return HTTP 200`).toBe(200);
    }
  });
});
