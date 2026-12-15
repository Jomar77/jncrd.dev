import { test, expect } from '@playwright/test';

test('has hero header', async ({ page }) => {
  await page.goto('/');

  // Expect a title "to contain" a substring.
  await expect(page.locator('h1')).toContainText("Hi, I'm Jomar.");
});

test('can type in the chat input', async ({ page }) => {
  await page.goto('/');

  // The GDPR consent banner gates the chat input until accepted.
  await page.getByRole('button', { name: /Accept and continue/i }).click();

  const chatInput = page.locator('input');
  await expect(chatInput).toBeVisible();

  // Type a message
  await chatInput.fill('What are your skills?');
});

// Some browsers have no WebGL (GPU turned off, older devices, headless).
// The seasonal 3D mark must not take the whole page down there.
test('has hero header without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (typeof type === 'string' && type.startsWith('webgl')) return null;
      return original.call(this, type, ...args);
    };
  });

  await page.goto('/');

  await expect(page.locator('h1')).toContainText("Hi, I'm Jomar.");
});
