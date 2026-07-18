---
description: Capture a screenshot of the running game at a given state
argument-hint: "[what to capture, e.g. 'the runner HUD' or 'the A1 zone']"
---

Take a screenshot of the running game to visually verify: **$ARGUMENTS**

Steps:
1. Make sure the Astro dev server is running at http://localhost:4321
   (start it in the background if not).
2. Write a short Playwright script **inside the repo** (so
   `@playwright/test` resolves) — model it on
   `scripts/capture-landing-assets.mjs`: launch chromium, go to `/`, pass
   the landing (new profile → "Crear mi personaje" wizard, or returning →
   "Continuar jugando"), pick a zone, and skip the tour if present.
3. Navigate to the requested state. Use tank-control steering: read
   `window.__exploration.debugInfo` (player position, `yaw`, target),
   turn toward the target (A/D) then drive forward (W).
4. Screenshot to the scratchpad, read it back, and describe what you see.
5. Delete the throwaway script when done.
