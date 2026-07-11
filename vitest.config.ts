/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**'],
      // Rendering/bootstrap code is verified manually or via E2E, not unit tests.
      exclude: [
        'src/main.ts',
        'src/scenes/**',
        'src/pages/**',
        'src/content/**',
        'src/core/RafScheduler.ts', // requestAnimationFrame glue, browser-only
        'src/ui/overlays/**', // DOM-only presentation, verified in browser
      ],
    },
  },
});
