import { test, expect } from '@playwright/test';

const ORIGINAL_TITLE = 'Jomar Nacorda — Software Engineer & Systems Builder';
const AWAY_TITLE = '👋 Come back — Jomar has more to show you!';

// Playwright can't truly background a tab, so we emulate the Page Visibility
// API: override visibilityState/hidden and fire visibilitychange.
async function setTabVisibility(page, state) {
  await page.evaluate((visibilityState) => {
    Object.defineProperty(document, 'visibilityState', {
      value: visibilityState,
      configurable: true,
    });
    Object.defineProperty(document, 'hidden', {
      value: visibilityState === 'hidden',
      configurable: true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);
}

test('changes the tab title when the user leaves the tab', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(ORIGINAL_TITLE);

  await setTabVisibility(page, 'hidden');
  await expect(page).toHaveTitle(AWAY_TITLE);
});

test('restores the original title when the user returns to the tab', async ({ page }) => {
  await page.goto('/');

  await setTabVisibility(page, 'hidden');
  await expect(page).toHaveTitle(AWAY_TITLE);

  await setTabVisibility(page, 'visible');
  await expect(page).toHaveTitle(ORIGINAL_TITLE);
});
