/* global Bun, URL, Response */
import assert from 'node:assert/strict';
import process from 'node:process';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const browser = await chromium.launch();
const server = Bun.serve({
  hostname: '127.0.0.1',
  port: 0,
  fetch(request) {
    const { pathname } = new URL(request.url);
    return new Response(Bun.file(pathname === '/' ? 'dist/index.html' : `dist${pathname}`));
  },
});
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(server.url.href);
  await page
    .locator('#udbydere')
    .evaluate(
      (element) =>
        element.closest('astro-island').hasAttribute('ssr') &&
        new Promise((resolve) =>
          element.closest('astro-island').addEventListener('astro:hydrate', () => resolve(true)),
        ),
    );
  if (process.argv[2] === 'accessibility') {
    const { violations } = await new AxeBuilder({ page }).analyze();
    assert.deepEqual(violations, []);
  } else {
    const search = page.getByPlaceholder('Udbyder, kommentar eller kilde');
    const rows = page.locator('tbody tr:visible');
    await rows.first().waitFor();
    await search.fill('zzzznonexistentprovider');
    await rows.first().waitFor({ state: 'hidden' });
    await search.fill('');
    await rows.first().waitFor();
  }
} finally {
  server.stop(true);
  await browser.close();
}
