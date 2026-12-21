const { test, expect } = require('@playwright/test');

/**
 * The event listing is the core of the site. These checks confirm a visitor
 * can see events and open one, which is the main path to value.
 */

test.describe('Event listing', () => {
  test('event list shows at least one event', async ({ page }) => {
    await page.goto('/event-list');

    const eventLinks = page.locator('a[href*="event-details"]');
    await expect(eventLinks.first()).toBeVisible();

    const count = await eventLinks.count();
    expect(count, 'event list should display events').toBeGreaterThan(0);
  });

  test('an event can be opened from the list and shows its own page', async ({ page }) => {
    await page.goto('/event-list');

    const firstEvent = page.locator('a[href*="event-details"]').first();
    const href = await firstEvent.getAttribute('href');
    expect(href, 'event card should link somewhere').toBeTruthy();

    const response = await page.goto(href);
    expect(response.status()).toBe(200);

    await expect(page.locator('h1').first()).toBeVisible();
    expect(page.url()).toContain('event-details');
  });

  test('homepage surfaces upcoming events', async ({ page }) => {
    await page.goto('/');
    // Assert on the event links, not on a heading: the widget's built-in
    // "Upcoming Events" title is hidden on desktop by design (a custom
    // section heading replaces it), so heading text differs by viewport.
    const eventLinks = page.locator('a[href*="event-details"]');
    await expect(
      eventLinks.first(),
      'homepage should link to at least one upcoming event'
    ).toBeVisible({ timeout: 15000 });
  });
});
