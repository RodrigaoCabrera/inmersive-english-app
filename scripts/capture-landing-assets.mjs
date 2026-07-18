/* global process, window, indexedDB */
// Captures curated in-game screenshots used as the landing page's visual
// material. Rerun after visual changes: node scripts/capture-landing-assets.mjs
import { chromium } from '@playwright/test';

const outDir = process.argv[2] ?? 'public/assets/landing';
const browser = await chromium.launch({ args: ['--force-device-scale-factor=1'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

const shot = (name) =>
  page.screenshot({ path: `${outDir}/${name}.jpg`, type: 'jpeg', quality: 82 });

// Tank-control steering: turn toward the target (A/D), then drive (W).
async function walkTo(targetId, x, z) {
  for (let step = 0; step < 260; step++) {
    const info = await page.evaluate(() => window.__exploration?.debugInfo ?? null);
    if (!info || info.target === targetId) break;
    const [px, , pz] = info.player;
    let diff = Math.atan2(x - px, z - pz) - info.yaw;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    if (Math.abs(diff) > 0.2) {
      const key = diff > 0 ? 'a' : 'd';
      await page.keyboard.down(key);
      await page.waitForTimeout(80);
      await page.keyboard.up(key);
    } else {
      await page.keyboard.down('w');
      await page.waitForTimeout(150);
      await page.keyboard.up('w');
    }
  }
}

// The game lives at /play; a fresh profile opens the wizard automatically.
await page.goto('http://localhost:4321/play');
await page.evaluate(() => indexedDB.deleteDatabase('immersive-english'));
await page.reload();
await page.waitForTimeout(1800);

// Fresh profile → wizard → A1: the flyover starts (aerial material).
for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /siguiente|next/i }).click();
await page.getByRole('button', { name: /a jugar|let's play/i }).click();
await page.getByRole('button', { name: /^A1/ }).click();
await page.waitForFunction(() => window.__exploration);
await page.waitForTimeout(2600);
// Hide the HUD for the aerial: it's marketing material, not gameplay UI.
await page.addStyleTag({ content: '.ie-hud { display: none !important; }' });
await shot('zone-a1-aerial');
await page.evaluate(() => {
  document.querySelectorAll('style').forEach((node) => {
    if (node.textContent?.includes('.ie-hud { display: none')) node.remove();
  });
});
await page.getByRole('button', { name: /saltar recorrido|skip tour/i }).click();
await page.waitForTimeout(600);

// Exploration: player next to a coach with the interaction aura lit.
await walkTo('listening-coach', 14, 6);
await page.waitForTimeout(500);
await shot('exploration-npc');

// Notebook hub.
await page.keyboard.press('n');
await page.waitForTimeout(900);
await shot('notebook');
await page.getByRole('button', { name: /cerrar|close/i }).click();
await page.waitForTimeout(400);

// Runner with the WORD = [?] HUD mid-wave.
await walkTo('runner-coach', 8, -2);
await page.keyboard.press('e');
await page.waitForSelector('#runner-hud');
await page.waitForTimeout(2600);
await shot('runner');

// Coffee shop: reload back to exploration, then talk to the barista.
// (A returning profile at /play lands straight on the zone picker.)
await page.reload();
await page.waitForTimeout(1800);
await page.getByRole('button', { name: /^A1/ }).click();
await page.waitForFunction(() => window.__exploration);
await page.waitForTimeout(1200);
await walkTo('barista', -6, -8);
await page.waitForTimeout(500);
await shot('cafe-npc'); // the café corner in the world (real models)
await page.keyboard.press('e');
await page.waitForSelector('#coffeeshop-dialog', { timeout: 15000 });
await page.waitForTimeout(1200);
await shot('coffee');

await browser.close();
