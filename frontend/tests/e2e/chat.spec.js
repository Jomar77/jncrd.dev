import { test, expect } from '@playwright/test';

test('has hero header', async ({ page }) => {
  await page.goto('/');

  // Expect a title "to contain" a substring.
  await expect(page.locator('h1')).toContainText("Hi, I'm Jomar.");
});

test('can type in the chat input', async ({ page }) => {
  await page.goto('/');

  const chatInput = page.locator('input');
  await expect(chatInput).toBeVisible();

  // Type a message
  await chatInput.fill('What are your skills?');
});
