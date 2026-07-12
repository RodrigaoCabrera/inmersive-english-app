/* global process, window */
// Dev utility: drives the running app and captures screenshots for visual
// review. Usage: node scripts/dev-shots.mjs <output-dir>
import { chromium } from '@playwright/test';

const outDir = process.argv[2] ?? '.';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://localhost:4321');
await page.waitForTimeout(1500);

// Skip landing/onboarding (fresh profile each run: clear storage first).
const create = page.getByRole('button', { name: /crear mi personaje|create my character/i }).first();
if (await create.isVisible().catch(() => false)) {
  await create.click();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /siguiente|next/i }).click();
  await page.getByRole('button', { name: /a jugar|let's play/i }).click();
} else {
  await page.getByRole('button', { name: /continuar jugando|keep playing/i }).first().click();
}
await page.getByRole('button', { name: /^A1/ }).click();
await page.getByRole('button', { name: /entendido|got it/i }).click({ timeout: 2000 }).catch(() => {});
await page.waitForFunction(() => window.__exploration);
await page.waitForTimeout(2500);
await page.screenshot({ path: `${outDir}/game-spawn.png` });

// Walk toward the runner coach to see the active state.
for (let i = 0; i < 18; i++) {
  await page.keyboard.down('d');
  await page.waitForTimeout(140);
  await page.keyboard.up('d');
}
await page.waitForTimeout(400);
await page.screenshot({ path: `${outDir}/game-near-npc.png` });

// Walk "backward" (S): the camera should orbit behind the player.
await page.keyboard.down('s');
await page.waitForTimeout(1800);
await page.keyboard.up('s');
await page.waitForTimeout(300);
await page.screenshot({ path: `${outDir}/game-walk-s.png` });
await browser.close();
