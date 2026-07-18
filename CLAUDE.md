# Immersive English

A browser game for learning English by living in a 3D city: you explore
open zones, talk to characters, and each one launches a small activity
(driving runner, listening, situational dialogue). Progress is XP + spaced
repetition, no streaks.

## Stack

- **Astro 7** shell (`src/pages/index.astro`) mounting a client-side app.
- **Three.js** for all 3D (scenes, entities, minigames).
- **TypeScript** (strict), ES modules, no framework runtime.
- **Vitest** (+ v8 coverage) for unit/integration; **Playwright** for E2E.
- **Zod** for persisted-data validation. **IndexedDB** for storage.
- Art: Kenney CC0 models in `public/assets/models/`.

## Commands

| Task | Command |
|------|---------|
| Dev server | `npm run dev` (Astro at http://localhost:4321) |
| Unit/integration tests | `npm test` (vitest + coverage) |
| Single test file | `npx vitest run tests/path/to/x.test.ts` |
| Typecheck | `npm run typecheck` (`astro check && tsc --noEmit`) |
| Lint (autofix) | `npm run lint` (`eslint . --fix`) |
| E2E | `npm run test:e2e` (Playwright, needs dev server) |
| Build | `npm run build` |

Before calling any change done, the bar is: **typecheck + tests + lint + e2e
green**, and for anything with a runtime/visual surface, confirmed by
actually driving the app (see Visual verification).

## Architecture

Client bootstrap is `src/main.ts`: it wires repositories, the event bus,
the asset loader, activity factory, UI overlays, and a `GameStateMachine`
(`landing → onboarding → zoneMap → tutorial → exploring → inActivity /
paused / notebook`).

- `src/core/` — engine plumbing: `GameEngine` (decoupled update/render
  loop), `EventBus`, `RafScheduler`, `input/` (`InputManager` singleton,
  `Command`), `states/GameStateMachine`.
- `src/scenes/` — `ExplorationScene` (the open world), `SceneManager`,
  `assets/` (`AssetLoader` cache + placeholder, `GltfModelSource`,
  `CharacterAnimator`, `models`, `fitModel`), `zones/` (`ZoneBuilder`,
  `zones`), `minigames/` (`runner/`, `coffeeshop/`), `tour/` (first-visit
  aerial flyover).
- `src/entities/` — `Entity`, `EntityFactory` (data descriptor → world
  object), `InteractionSystem`, `InteractionIndicator` (NPC affordance),
  `player/` (`PlayerController` tank controls, `ThirdPersonCamera`).
- `src/activities/` — `ActivityFactory`, `ActivitySession` (persists SRS +
  XP + events on submit/finish), `runner/`, `situational/`, `evaluation/`,
  `exercises`/`exerciseBuilder`, `completion`.
- `src/learning/` — `progression`, `roadmap`, `achievements`, `items`
  (CEFR levels), `SessionPlanner`, `srs/` (SM-2).
- `src/config/` — tunables: `balance`, `player`, `settings`, `avatars`.
- `src/content/` — `loader`, `itemAssets` (word → 3D model map). Learning
  content is English-first and lives here, never in i18n.
- `src/persistence/` — `repositories` interface, `schemas` (Zod),
  `indexeddb/` (production) and `memory/` (tests). Both must pass the same
  `tests/persistence/repositoryContract.ts`.
- `src/ui/` — `i18n/` (`I18n`, `dictionaries`), `overlays/` (`Hud`,
  `Notebook`, `PauseOverlay`, `ResultsPanel`, `ZoneMap`, `TravelOverlay`,
  `TourOverlay`, `dom` helpers), `landing/` (scrollable product page +
  `HeroDiorama`), `onboarding/` (4-step wizard + `AvatarPreview`).

Tests mirror `src/` under `tests/`. E2E lives in `e2e/`. Dev-only capture
scripts (screenshots of the running game) live in `scripts/`.

## Conventions

- **Immutability**: return new objects; never mutate in place (spread for
  updates). State transitions produce new state.
- **Small, focused files** (~200–400 lines), organized by feature/domain.
- **i18n parity**: `es` is the source of truth for the key set; `en` must
  cover exactly the same keys (enforced by `tests/ui/i18n.test.ts`). UI
  strings only — learning content is not translated.
- **No `console.log`** in production code (warnings/errors via `console.warn`
  /`console.error` are fine). Handle errors explicitly; validate external
  data (repositories, storage) with Zod before use.
- **Persisted schema changes** use Zod `.default()` so older records migrate
  without wiping the player's data (see `settingsSchema`).
- Controls are **tank-style**: A/D turn the character (cumulative), W/S drive
  along its facing; the camera follows behind.

## Visual verification

This is a visual product — "tests pass" is not enough. For any change with a
visible surface, drive the running app and look:

- `npm run dev`, then a short Playwright script that enters the game via
  landing → onboarding → zone and screenshots the relevant state. See
  `scripts/capture-landing-assets.mjs` for the entry flow and the
  tank-control `walkTo` steering helper (`window.__exploration.debugInfo`
  exposes player position, `yaw`, and interaction target).
- Keep dev/one-off capture scripts inside the repo (so `@playwright/test`
  resolves) and clean up throwaway ones when done.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes,
community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when
  graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for
  relationships and `graphify explain "<concept>"` for focused concepts.
  These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md
  or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead
  of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or
  when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current
  (AST-only, no API cost).
