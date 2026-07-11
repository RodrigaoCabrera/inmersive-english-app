import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  use: {
    baseURL: 'http://localhost:4321',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Astro 7 daemonizes `astro dev`, so keep the spawned process alive or
    // Playwright reports "exited early". Reuses an already-running server.
    command: 'npx astro dev && node -e "setInterval(() => {}, 60000)"',
    url: 'http://localhost:4321',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
