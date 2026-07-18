---
description: Run the full quality gate — typecheck, tests, lint, and E2E
---

Run the project's full verification suite and report a concise pass/fail
summary. Stop and surface the first failure with its output; do not
declare success unless every step is green.

1. Typecheck: `npm run typecheck`
2. Unit/integration tests: `npm test`
3. Lint: `npx eslint .` (report only; do not autofix unless asked)
4. E2E: ensure the dev server is up (`npm run dev` in the background if
   needed), then `npm run test:e2e`

Report each step's result. For anything with a visible/runtime surface,
remind that a green suite still needs a visual check in the running app.
