/* global process, indexedDB */
// One-off check: wizard step 1 with live 3D avatar preview + close button.
import { chromium } from '@playwright/test';

const outDir = process.argv[2] ?? '.';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
// Fresh profile: wipe IndexedDB so the landing shows the new-user CTA.
await page.goto('http://localhost:4321');
await page.evaluate(() => indexedDB.deleteDatabase('immersive-english'));
await page.reload();
await page.waitForTimeout(1800);
await page.getByRole('button', { name: /crear mi personaje|create my character/i }).first().click();
await page.waitForTimeout(2500);
await page.screenshot({ path: `${outDir}/wizard-avatar.png` });
// Pick another avatar and confirm the preview swaps.
await page.getByRole('button', { name: /Ana/ }).click();
await page.waitForTimeout(1500);
await page.screenshot({ path: `${outDir}/wizard-avatar-ana.png` });
await browser.close();
