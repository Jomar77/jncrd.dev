import { test, expect } from '@playwright/test';

const FRAME = 'iframe[title="jncrd.dev mobile"]';

test('renders the site inside an iPhone frame at /mobile-view', async ({ page }) => {
  await page.goto('/mobile-view');

  // Device chrome (bezel, dynamic island, status bar, home indicator)
  await expect(page.getByTestId('ios-device')).toBeVisible();

  // The real site is embedded at phone width
  const iframe = page.locator(FRAME);
  await expect(iframe).toBeVisible();
  await expect(iframe).toHaveAttribute('src', '/');

  // The embedded page is the actual jncrd.dev home page
  const inner = page.frameLocator(FRAME);
  await expect(inner.locator('h1')).toContainText("Hi, I'm Jomar.");
});

test('forwards a season override to the embedded site', async ({ page }) => {
  await page.goto('/mobile-view?season=summer');

  const iframe = page.locator(FRAME);
  await expect(iframe).toHaveAttribute('src', '/?season=summer');

  // The embedded site applies the seasonal theme class
  const inner = page.frameLocator(FRAME);
  await expect(inner.locator('html')).toHaveClass(/theme-summer/);
});

test('ignores an invalid season param', async ({ page }) => {
  await page.goto('/mobile-view?season=monsoon');

  await expect(page.locator(FRAME)).toHaveAttribute('src', '/');
});

// The status bar (time, signal, battery) must sit above the site, not on top of its navbar.
test('the embedded site starts below the status bar', async ({ page }) => {
  await page.goto('/mobile-view');

  const bar = await page.getByTestId('ios-status-bar').boundingBox();
  const frame = await page.locator(FRAME).boundingBox();
  expect(bar).not.toBeNull();
  expect(frame.y).toBeGreaterThanOrEqual(bar.y + bar.height);
});

// The frame page collects nothing; only the site inside the phone asks for consent.
test('shows one consent banner, inside the phone', async ({ page }) => {
  await page.goto('/mobile-view');

  const inner = page.frameLocator(FRAME);
  await expect(inner.getByRole('button', { name: 'Accept and continue' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Accept and continue' })).toHaveCount(0);
});
