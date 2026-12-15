import { test, expect } from '@playwright/test';

// Some browsers have no WebGL (disabled GPU, old devices, headless).
// The seasonal 3D mark must not take the whole page down there.
test('home page renders without WebGL', async ({ page }) => {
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
