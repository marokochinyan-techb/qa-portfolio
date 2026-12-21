const { test, expect } = require('@playwright/test');

/**
 * Light performance guardrails. Not a replacement for Lighthouse, but enough
 * to catch a page that has quietly become very slow or very heavy.
 */

test.describe('Performance guardrails', () => {
  test('homepage finishes loading within 10 seconds', async ({ page }) => {
    const start = Date.now();
    await page.goto('/', { waitUntil: 'load' });
    const elapsed = Date.now() - start;

    expect(elapsed, `homepage took ${elapsed}ms to load`).toBeLessThan(10000);
  });

  test('no failed network requests on the homepage', async ({ page }) => {
    const failed = [];
    page.on('response', (response) => {
      if (response.status() >= 400) {
        failed.push(`${response.status()} ${response.url()}`);
      }
    });

    await page.goto('/', { waitUntil: 'load' });
    expect(failed, `broken requests:\n${failed.join('\n')}`).toEqual([]);
  });

  test('no uncaught JavaScript errors on the homepage', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto('/', { waitUntil: 'load' });
    expect(errors, `JavaScript errors:\n${errors.join('\n')}`).toEqual([]);
  });
});
