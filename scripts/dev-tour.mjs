/* global process, window, indexedDB */
// One-off check: fresh profile → zone entry starts the aerial flyover.
import { chromium } from '@playwright/test';

const outDir = process.argv[2] ?? '.';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://localhost:4321');
await page.evaluate(() => indexedDB.deleteDatabase('immersive-english'));
await page.reload();
await page.waitForTimeout(1800);
await page.getByRole('button', { name: /crear mi personaje|create my character/i }).first().click();
for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /siguiente|next/i }).click();
await page.getByRole('button', { name: /a jugar|let's play/i }).click();
await page.getByRole('button', { name: /^A1/ }).click();
await page.waitForFunction(() => window.__exploration);
await page.waitForTimeout(2600); // first stop: the café
await page.screenshot({ path: `${outDir}/tour-cafe.png` });
await page.waitForTimeout(5000); // second stop: the runner coach
await page.screenshot({ path: `${outDir}/tour-runner.png` });
// Pause menu check afterwards: skip and hit ESC.
await page.getByRole('button', { name: /saltar recorrido|skip tour/i }).click();
await page.waitForTimeout(800);
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
await page.screenshot({ path: `${outDir}/pause-menu.png` });
await browser.close();
