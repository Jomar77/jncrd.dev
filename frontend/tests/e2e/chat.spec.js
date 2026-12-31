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

// #22: the health check must tell "busy" (429/5xx) apart from "down" (no answer).
// The app skips its health check when navigator.webdriver is set, so these tests
// unset it, and start as a consented, verified visitor so the chat input shows.
async function startVerifiedWithHealthCheck(page) {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    localStorage.setItem('gdpr_consent', 'true');
    localStorage.setItem('jncrd_is_verified', 'true');
    localStorage.setItem('jncrd_token', 'test-token');
    localStorage.setItem('jncrd_questions_remaining', '3');
  });
}

test('a 429 on the health check keeps the real chat and says it is busy', async ({ page }) => {
  await startVerifiedWithHealthCheck(page);
  let healthChecked = false;
  await page.route('**/api/health/live', (route) => {
    healthChecked = true;
    return route.fulfill({ status: 429, contentType: 'application/json', body: '{"detail":"Too many requests"}' });
  });
  await page.route('**/api/health', (route) => {
    healthChecked = true;
    return route.fulfill({ status: 429, contentType: 'application/json', body: '{"detail":"Too many requests"}' });
  });

  await page.goto('/');

  await expect(page.getByText(/busy, try again shortly/i)).toBeVisible();
  expect(healthChecked).toBe(true);
  await expect(page.getByText('3 questions remaining')).toBeVisible();
  await expect(page.getByText('Backup bot')).toHaveCount(0);
});

test('a network error on the health check still switches to the backup bot', async ({ page }) => {
  await startVerifiedWithHealthCheck(page);
  await page.route('**/api/health/live', (route) => route.abort('connectionrefused'));
  await page.route('**/api/health', (route) => route.abort('connectionrefused'));

  await page.goto('/');

  await expect(page.getByText('Backup bot')).toBeVisible();
});

// A new visitor (not verified) with the API down must get the backup bot straight
// away, not an email form whose Send OTP is the only way out.
test('a new visitor with the API down gets the backup bot without the email form', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    localStorage.setItem('gdpr_consent', 'true');
  });
  await page.route('**/api/**', (route) => route.abort('connectionrefused'));

  await page.goto('/');

  await expect(page.getByText('Backup bot')).toBeVisible();
  await expect(page.getByPlaceholder('your@email.com')).toHaveCount(0);
  await page.getByPlaceholder("Ask me anything about Jomar's resume...").fill('What are your skills?');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('paragraph').filter({ hasText: 'What are your skills?' })).toBeVisible();
});

test('the chat request no longer sends the email', async ({ page }) => {
  await startVerifiedWithHealthCheck(page);
  await page.addInitScript(() => localStorage.setItem('jncrd_email', 'visitor@example.com'));
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  let askBody = null;
  await page.route('**/api/chat/ask', (route) => {
    askBody = route.request().postDataJSON();
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"answer":"Hello","questions_remaining":2}' });
  });

  await page.goto('/');
  await page.getByPlaceholder("Ask me anything about Jomar's resume...").fill('Who is Jomar?');
  await page.getByRole('button', { name: 'Send message' }).click();

  await expect(page.getByText('2 questions remaining')).toBeVisible();
  expect(askBody).toEqual({ question: 'Who is Jomar?' });
});

async function askOnce(page, askReply) {
  await startVerifiedWithHealthCheck(page);
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.route('**/api/chat/ask', (route) => route.fulfill(askReply));
  await page.goto('/');
  await page.getByPlaceholder("Ask me anything about Jomar's resume...").fill('Who is Jomar?');
  await page.getByRole('button', { name: 'Send message' }).click();
}

// The answer must stay on screen: scrolling the page so the end of the chat sits at
// the top of the viewport hid the answer under the navbar.
test('the answer stays in view after sending a question', async ({ page }) => {
  const answer = 'Jomar builds event-driven systems and full-stack .NET and React apps. '.repeat(6);
  await askOnce(page, { status: 200, contentType: 'application/json', body: JSON.stringify({ answer, questions_remaining: 2 }) });

  await expect(page.getByText('2 questions remaining')).toBeVisible();
  await page.waitForTimeout(1500); // let the smooth scroll finish
  await expect(page.getByRole('paragraph').filter({ hasText: 'Jomar builds event-driven systems' })).toBeInViewport();
  await expect(page.getByPlaceholder("Ask me anything about Jomar's resume...")).toBeInViewport();
});

// Answers come with line breaks (lists, paragraphs); the bubble must show them,
// not run every bullet into one paragraph.
test('the answer keeps its line breaks', async ({ page }) => {
  const answer = 'Jomar works on:\n\n• **Databases**: PostgreSQL.\n• **Cloud**: Azure.';
  await askOnce(page, { status: 200, contentType: 'application/json', body: JSON.stringify({ answer, questions_remaining: 2 }) });

  const bubble = page.getByRole('paragraph').filter({ hasText: 'Jomar works on:' });
  await expect(bubble).toBeVisible();
  expect(await bubble.innerText()).toContain('PostgreSQL.\n• Cloud');
});

test('a non-JSON 503 from the chat request says busy instead of switching to the backup bot', async ({ page }) => {
  await askOnce(page, { status: 503, contentType: 'text/html', body: '<html><body>Service Unavailable</body></html>' });

  await expect(page.getByText(/busy, try again shortly/i).first()).toBeVisible();
  await expect(page.getByText('Backup bot')).toHaveCount(0);
});

test('a 503 with a detail from the API shows that detail', async ({ page }) => {
  await askOnce(page, {
    status: 503,
    contentType: 'application/json',
    body: '{"detail":"The AI is taking a rest today (daily budget reached). Try again tomorrow!"}',
  });

  await expect(page.getByText(/taking a rest today/)).toBeVisible();
  await expect(page.getByText('Backup bot')).toHaveCount(0);
});

// #21: the Compliance page shows the policy from src/content/privacy-policy.md, line for line.
test('compliance page shows the privacy policy text', async ({ page }) => {
  const { readFileSync } = await import('node:fs');
  const policy = readFileSync(new URL('../../src/content/privacy-policy.md', import.meta.url), 'utf8');
  await page.goto('/compliance');
  for (const line of policy.split('\n').filter((l) => l.trim())) {
    const text = line.replace(/^(#{1,2}|-) /, '').replaceAll('**', '');
    await expect(page.locator('body')).toContainText(text);
  }
});
