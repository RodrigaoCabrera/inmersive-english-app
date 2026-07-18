import { expect, test, type Page } from '@playwright/test';

/**
 * Critical flow E2E (spec success criteria 1-4): enter the game, walk to
 * the runner coach, play, and verify SRS progress survives a page reload.
 * Uses the dev-only window.__exploration debug handle for navigation.
 */

interface DebugInfo {
  player: [number, number, number];
  yaw: number;
  target: string | null;
}

async function debugInfo(page: Page): Promise<DebugInfo | null> {
  return page.evaluate(
    () =>
      (window as unknown as { __exploration?: { debugInfo: DebugInfo } })
        .__exploration?.debugInfo ?? null,
  );
}

async function startGame(page: Page): Promise<void> {
  // The landing is a static page; its CTA navigates to /play (label says
  // "create my character" or, for a returning profile, "keep playing").
  await page.goto('/');
  await page
    .getByRole('link', {
      name: /crear mi personaje|continuar jugando|create my character|keep playing/i,
    })
    .first()
    .click();

  // At /play: the first-ever visit opens the 4-step wizard automatically;
  // a returning player lands straight on the zone picker.
  const wizardNext = page.getByRole('button', { name: /siguiente|next/i });
  const zoneA1 = page.getByRole('button', { name: /^A1/ });
  await expect(wizardNext.or(zoneA1).first()).toBeVisible({ timeout: 20_000 });
  if (await wizardNext.isVisible().catch(() => false)) {
    // Defaults are enough to click through without filling anything in.
    for (let step = 0; step < 3; step++) {
      await wizardNext.click();
    }
    await page.getByRole('button', { name: /a jugar|let's play/i }).click();
  }

  // Zones are never locked: pick A1 from the zone picker to enter.
  await zoneA1.click();
  // First-ever visit only: skip the aerial flyover tour.
  await page
    .getByRole('button', { name: /saltar recorrido|skip tour/i })
    .click({ timeout: 4000 })
    .catch(() => {});
  await page.waitForFunction(
    () => (window as unknown as { __exploration?: unknown }).__exploration,
  );
}

/**
 * Tank-control steering toward a target: turn (A/D) until roughly facing
 * it, then drive forward (W), until it becomes interactable. Forward is
 * (sin yaw, cos yaw), so the desired heading is atan2(dx, dz).
 */
async function walkTo(
  page: Page,
  targetId: string,
  x: number,
  z: number,
): Promise<void> {
  for (let step = 0; step < 260; step++) {
    const info = await debugInfo(page);
    if (!info) {
      break;
    }
    if (info.target === targetId) {
      return;
    }
    const [px, , pz] = info.player;
    const desired = Math.atan2(x - px, z - pz);
    let diff = desired - info.yaw;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff)); // shortest angle
    if (Math.abs(diff) > 0.2) {
      const key = diff > 0 ? 'a' : 'd'; // A increases yaw, D decreases
      await page.keyboard.down(key);
      await page.waitForTimeout(80);
      await page.keyboard.up(key);
    } else {
      await page.keyboard.down('w');
      await page.waitForTimeout(150);
      await page.keyboard.up('w');
    }
  }
  throw new Error(`Never reached interaction range of "${targetId}"`);
}

function srsCount(page: Page): Promise<number> {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('immersive-english');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error as Error);
    });
    const count = await new Promise<number>((resolve) => {
      const query = db.transaction('srs', 'readonly').objectStore('srs').count();
      query.onsuccess = () => resolve(query.result);
    });
    db.close();
    return count;
  });
}

test('runner progress persists across page reloads', async ({ page }) => {
  await startGame(page);

  // Walk to the runner coach and launch the minigame.
  await walkTo(page, 'runner-coach', 8, -2);
  await page.keyboard.press('e');
  await expect(page.locator('#runner-hud')).toBeVisible();

  // Driving straight answers waves; each answer persists its SM-2 state.
  await expect.poll(() => srsCount(page), { timeout: 30_000 }).toBeGreaterThan(0);

  // Reload: the persisted progress must survive and reach the HUD.
  await page.reload();
  await startGame(page);
  expect(await srsCount(page)).toBeGreaterThan(0);
  await expect(page.locator('.ie-hud')).toContainText('Zona A1');
  await expect(page.locator('.ie-hud .ie-bar-label')).toHaveText(
    /[1-9]\d*\/119/,
  );
});

test('world exploration holds a playable frame rate', async ({ page }) => {
  await startGame(page);

  const fps = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let frames = 0;
        const start = performance.now();
        const tick = (): void => {
          frames += 1;
          if (performance.now() - start < 2000) {
            requestAnimationFrame(tick);
          } else {
            resolve((frames * 1000) / (performance.now() - start));
          }
        };
        requestAnimationFrame(tick);
      }),
  );

  // Headless chromium renders in software (SwiftShader), so this is only
  // a smoke floor. Measured on real hardware (headed Chrome, GPU): 60 fps.
  expect(fps).toBeGreaterThan(8);
});
