/* global process, document, indexedDB */
// One-off check: section captures of the reworked landing.
import { chromium } from '@playwright/test';

const outDir = process.argv[2] ?? '.';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://localhost:4321');
await page.evaluate(() => indexedDB.deleteDatabase('immersive-english'));
await page.reload();
await page.waitForTimeout(2500);

const scrollToId = (id) =>
  page.evaluate((sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ block: 'start' });
  }, id);

await scrollToId('how');
await page.waitForTimeout(700);
await page.screenshot({ path: `${outDir}/landing2-how.png` });
await scrollToId('zones');
await page.waitForTimeout(700);
await page.screenshot({ path: `${outDir}/landing2-zones.png` });
await scrollToId('activities');
await page.waitForTimeout(700);
await page.screenshot({ path: `${outDir}/landing2-activities.png` });
await page.getByRole('button', { name: /diálogos|dialogues/i }).click();
await page.waitForTimeout(700);
await page.screenshot({ path: `${outDir}/landing2-dialog-tab.png` });
await browser.close();
