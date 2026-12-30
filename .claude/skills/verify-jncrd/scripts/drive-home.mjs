// Home and static pages, run by `verify.sh drive-home` inside the browser container.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const browser = await chromium.launch();
const results = [];
try {
  for (const [w, h] of [[390, 844], [1280, 900]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto('http://localhost:5173/');
    await page.locator('h1').filter({ hasText: "Hi, I'm Jomar." }).waitFor();
    await page.getByRole('button', { name: /Accept and continue/i }).waitFor();
    await page.screenshot({ path: `/out/home-${w}.png` });
    if (w === 1280) writeFileSync('/out/home.aria.txt', await page.locator('body').ariaSnapshot());
    results.push({ page: '/', width: w, ok: true });
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  for (const path of ['/compliance', '/otp-compliance']) {
    await page.goto(`http://localhost:5173${path}`);
    await page.locator('h1, h2').first().waitFor();
    await page.screenshot({ path: `/out${path}.png` });
    results.push({ page: path, heading: await page.locator('h1, h2').first().innerText(), ok: true });
  }
  await page.goto('http://localhost:5173/mobile-view');
  await page.getByTestId('ios-device').waitFor();
  await page.frameLocator('iframe[title="jncrd.dev mobile"]').locator('h1').filter({ hasText: "Hi, I'm Jomar." }).waitFor();
  await page.screenshot({ path: '/out/mobile-view.png' });
  results.push({ page: '/mobile-view', ok: true });
  console.log('drive-home OK');
} catch (e) {
  results.push({ error: String(e) }); console.error(e); process.exitCode = 1;
} finally {
  writeFileSync('/out/result.json', JSON.stringify(results, null, 2));
  await browser.close();
}
