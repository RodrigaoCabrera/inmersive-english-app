/* global process, window, indexedDB */
// One-off visual QA of the quality pass: static landing + new in-game UI.
// Usage: node scripts/dev-quality-pass.mjs <outDir>
import { chromium } from '@playwright/test';

const outDir = process.argv[2] ?? '.';
const browser = await chromium.launch({ args: ['--force-device-scale-factor=1'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const shot = (name, opts = {}) =>
  page.screenshot({ path: `${outDir}/${name}.png`, ...opts });

// 1. Static landing (es): hero + full page.
await page.goto('http://localhost:4321/');
await page.waitForTimeout(1200);
await shot('01-landing-hero');
await shot('02-landing-full', { fullPage: true });

// 2. English route.
await page.goto('http://localhost:4321/en');
await page.waitForTimeout(800);
await shot('03-landing-en');

// 3. Game boot with a fresh profile → wizard opens at /play.
await page.goto('http://localhost:4321/play');
await page.evaluate(() => indexedDB.deleteDatabase('immersive-english'));
await page.reload();
const next = page.getByRole('button', { name: /siguiente|next/i }).first();
await next.waitFor({ timeout: 15000 });
await page.waitForTimeout(600);
await shot('04-wizard-step1');
await next.click();
await next.click();
await page.waitForTimeout(400);
await shot('05-wizard-goals');
await next.click();
await page.getByRole('button', { name: /a jugar|let's play/i }).click();

// 4. Zone map.
const zoneA1 = page.getByRole('button', { name: /^A1/ });
await zoneA1.waitFor({ timeout: 15000 });
await page.waitForTimeout(400);
await shot('06-zone-map');
await zoneA1.click();

// 5. Tour card, then exploration HUD.
await page.waitForFunction(() => window.__exploration, null, { timeout: 20000 });
await page.waitForTimeout(1500);
await shot('07-tour-card');
await page
  .getByRole('button', { name: /saltar recorrido|skip tour/i })
  .click({ timeout: 4000 })
  .catch(() => {});
await page.waitForTimeout(800);
await shot('08-exploration-hud');

// 6. Notebook and pause overlays.
await page.keyboard.press('n');
await page.waitForTimeout(700);
await shot('09-notebook');
await page.getByRole('button', { name: /cerrar|close/i }).click();
await page.waitForTimeout(400);
await page.keyboard.press('Escape');
await page.waitForTimeout(600);
await shot('10-pause');

await browser.close();
