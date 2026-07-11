# Immersive English

Juego web 3D para aprender inglés explorando un mundo (Three.js + Astro +
TypeScript). Los niveles del juego siguen los niveles CEFR (A1 → C2), el
aprendizaje usa repetición espaciada (SM-2) y las actividades son minijuegos:
un runner de vocabulario, listening con TTS y escenarios situacionales como
pedir un café, escribiendo o hablando (Web Speech API).

## Correr el proyecto

```powershell
npm install
npm run dev        # http://localhost:4321
```

| Script | Qué hace |
|--------|----------|
| `npm run dev` | Dev server (Astro) |
| `npm run build` | Build de producción |
| `npm run test` | Tests unitarios/integración con cobertura (Vitest) |
| `npm run test:e2e` | E2E del flujo crítico (Playwright) |
| `npm run typecheck` | `astro check` + `tsc` |
| `npm run lint` | ESLint |

## Cómo se juega

WASD/flechas para moverse, **E** para interactuar, **Escape** para pausar.
Los NPCs lanzan actividades; el progreso (XP, racha, repetición espaciada)
persiste en IndexedDB. Completar todos los ítems de una zona desbloquea la
siguiente (viajás en la van/taxi).

## Documentación

- `docs/SPEC.md` — especificación (objetivo, pedagogía, arquitectura, patrones)
- `docs/PLAN.md` — plan de implementación por fases
- `docs/TASKS.md` — desglose de tareas con criterios de aceptación
- `docs/VERIFICATION.md` — verificación final contra los success criteria

Assets 3D: packs CC0 de [Kenney](https://kenney.nl)
(`public/assets/models/LICENSE-kenney.txt`).
