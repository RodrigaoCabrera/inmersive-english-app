/* global process, window */
// One-off check: enter the runner, capture prompt state and wave reveal.
import { chromium } from '@playwright/test';

const outDir = process.argv[2] ?? '.';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://localhost:4321/play');
await page.waitForTimeout(1500);

const wizardNext = page.getByRole('button', { name: /siguiente|next/i }).first();
if (await wizardNext.isVisible().catch(() => false)) {
  for (let i = 0; i < 3; i++) await wizardNext.click();
  await page.getByRole('button', { name: /a jugar|let's play/i }).click();
}
await page.getByRole('button', { name: /^A1/ }).click();
await page.getByRole('button', { name: /entendido|got it/i }).click({ timeout: 2000 }).catch(() => {});
await page.waitForFunction(() => window.__exploration);
await page.waitForTimeout(1000);

// Walk to the runner coach at (8, -2) and start the minigame.
for (let step = 0; step < 120; step++) {
  const info = await page.evaluate(() => window.__exploration?.debugInfo ?? null);
  if (!info || info.target === 'runner-coach') break;
  const [px, , pz] = info.player;
  const dx = 8 - px;
  const dz = -2 - pz;
  const key = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'd' : 'a') : dz < 0 ? 'w' : 's';
  await page.keyboard.down(key);
  await page.waitForTimeout(140);
  await page.keyboard.up(key);
}
await page.keyboard.press('e');
await page.waitForSelector('#runner-hud', { timeout: 5000 });
await page.waitForTimeout(2000);
await page.screenshot({ path: `${outDir}/runner-prompt.png` });
// First wave resolves at z=-30 → ~5s at 6 m/s; wait and catch the reveal.
await page.waitForTimeout(3800);
await page.screenshot({ path: `${outDir}/runner-reveal.png` });
await browser.close();
