# Plan de implementación — Immersive English

**Basado en:** `docs/SPEC.md` v1 aprobada
**Estado:** Borrador — pendiente de aprobación

## Componentes principales y dependencias

```
config/  ──────────────┐
core/ (engine, events) ─┼──→ scenes/ (mundo, zonas, minijuegos)
learning/ (SRS, currículo) ─┼──→ activities/ (ejercicios + evaluación)
persistence/ (repos) ───┘         │
audio/ (TTS, voz) ────────────────┤
ui/ (HUD, i18n) ──────────────────┘
content/ (JSON A1/A2) → consumido por learning/ y activities/
```

Regla de dependencia: `learning/` y `activities/` (dominio) **no dependen** de
Three.js ni del DOM. `scenes/` y `ui/` dependen del dominio, nunca al revés.

## Fases (orden de construcción)

### Fase 0 — Scaffolding
Astro + TypeScript strict + ESLint + Vitest (vía `getViteConfig`) + estructura de
carpetas de la spec + scripts npm (`dev/build/test/lint/typecheck`). Página Astro con
canvas Three.js girando un cubo (smoke test del pipeline client-side).
**Checkpoint:** todos los scripts corren verdes; el cubo renderiza.

### Fase 1 — Dominio pedagógico (TDD puro, sin 3D)
- Modelo de ítems (`LearningItem`) y currículo CEFR como **Composite** (nivel → unidad → ítem).
- **Strategy** `SchedulingStrategy` + implementación **SM-2** (testeada contra casos conocidos de Anki).
- `SessionPlanner`: ítems vencidos primero, luego contenido nuevo (i+1).
- `EvaluationStrategy` + primeras implementaciones (selección de objeto correcto, transcripción/dictado, similitud de speaking).
- XP, rachas y reglas de desbloqueo de zonas (funciones puras).
**Checkpoint:** cobertura ≥80 % en `learning/` y `activities/`; todo testeado sin DOM.

### Fase 2 — Persistencia
- Interfaces **Repository** (`ProgressRepository`, `SrsRepository`, `SettingsRepository`).
- Implementación in-memory (para tests) e IndexedDB (con schema Zod al leer).
**Checkpoint:** tests de integración de repos verdes; datos sobreviven recarga en demo manual.

### Fase 3 — Motor del juego
- `GameEngine` (**Singleton**): game loop, delta time, ciclo update/render.
- `EventBus` tipado (**Observer**).
- Máquina de estados (**State**): `Menu`, `Exploring`, `InActivity`, `Paused`.
- `InputManager` (**Singleton**) + **Command** para acciones del jugador.
**Checkpoint:** tests unitarios de estados/eventos/comandos; loop estable a 60 fps con escena vacía.

### Fase 4 — Mundo explorable
- `SceneManager`, `ZoneBuilder` (**Builder**), `EntityFactory` (**Factory**), grafo de entidades (**Composite**).
- Pipeline de assets GLTF (Kenney/Quaternius) con loader + caché; fallback a primitivas.
- Controlador de personaje en 3ra persona + cámara + colisiones simples.
- Triggers de interacción (NPC/objeto → evento `activity:requested`).
**Checkpoint:** se camina por una zona A1 gris-box con assets reales en puntos clave; interactuar dispara el evento.

### Fase 5 — Framework de minijuegos + Vocabulary Runner
- Contrato `Minigame` (plantilla reutilizable): recibe ejercicios del `SessionPlanner`,
  reporta resultados vía `EvaluationStrategy` y `EventBus`.
- **Vocabulary Runner**: auto que avanza solo, 3 objetos en escalera por ola, palabra
  en HUD, acierto/error visual (rojo), puntos, meta. Los objetos 3D se resuelven por
  ítem desde un mapping palabra→asset.
- `ActivityFactory` conecta contenido JSON → ejercicio → minijuego.
**Checkpoint:** partida completa del Runner con 10 palabras A1; los resultados actualizan SM-2 y persisten.

### Fase 6 — Audio, voz y actividad situacional Coffee Shop
- `TtsAdapter` (speechSynthesis) y `SpeechRecognitionAdapter` (**Adapter**), con
  detección de soporte y degradación limpia.
- Minijuego de listening (TTS dice la palabra/frase, jugador elige/actúa).
- **Actividad situacional Coffee Shop** (plantilla `SituationalActivity`):
  - Fase tutorial: NPC presenta frases clave con TTS + explicación conceptual.
  - Fase producción: input escrito (texto) o hablado (SpeechRecognition).
  - `PhraseMatchEvaluation` (**Strategy**): normalización + distancia de edición +
    slots de palabras clave contra set de frases esperadas (TDD, sin 3D).
  - Feedback correctivo: el NPC instructor responde "Did you mean…?" con la frase
    esperada más cercana + explicación; el jugador reintenta.
**Checkpoint:** Coffee Shop completable escribiendo y hablando; el fallo produce el
feedback "Did you mean…" correcto; speaking degrada a solo-escrito en Firefox con aviso.

### Fase 7 — UI, HUD e i18n
- Overlay HTML: HUD (XP, racha, progreso de zona), menú principal, pantalla de
  resultados de actividad, pantalla de repaso diario.
- Sistema i18n liviano propio (diccionarios JSON, `es` por defecto), sin dependencia.
**Checkpoint:** flujo completo navegable; ningún string de UI hardcodeado.

### Fase 8 — Contenido A1 + esqueleto A2
- Schema Zod del contenido + validación al cargar y en un test.
- ~100 ítems A1 (vocabulario temático + frases) organizados en unidades; A2 esqueleto.
- Balance inicial de XP/desbloqueos en `config/`.
**Checkpoint:** zona A1 completable de punta a punta; completar A1 desbloquea A2.

### Fase 9 — Pulido y verificación final
- Performance (draw calls, instancing si hace falta, 60 fps en hardware medio).
- E2E Playwright del flujo crítico: entrar → runner → progreso persistido.
- Revisión contra los 7 Success Criteria de la spec.
**Checkpoint:** todos los Success Criteria verificados con evidencia.

## Paralelización posible

- Fase 1 (dominio) y Fase 3 (motor) son independientes entre sí (solo comparten tipos base).
- La autoría de contenido (Fase 8) puede empezar apenas exista el schema (definible al final de la Fase 1).
- Assets: la curación de packs Kenney/Quaternius puede hacerse en paralelo desde la Fase 0.

## Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| `SpeechRecognition` solo en Chrome/Edge y calidad variable | Adapter con detección de soporte; speaking es opcional, nunca bloquea progresión |
| SM-2 mal implementado arruina la pedagogía silenciosamente | TDD contra casos de referencia de Anki; property tests de intervalos |
| Scope creep en minijuegos (cada uno es un juego entero) | MVP = 1 runner + 1 listening + 1 escenario situacional, todos sobre el mismo framework `Minigame` |
| Evaluación de frases libres demasiado estricta o laxa | Evaluación cerrada contra frases esperadas con tolerancia calibrada por tests con ejemplos reales de errores típicos de hispanohablantes |
| Peso de assets GLTF (carga inicial lenta) | Carga por zona (lazy), Draco/meshopt si hace falta, presupuesto <10 MB para A1 |
| Sobre-ingeniería de patrones | Regla de la spec: cada patrón solo donde la tabla lo asigna; review con esa lente |
| IndexedDB con datos corruptos/viejos | Validación Zod al leer + versión de schema + migración o reset limpio |

## Verificación transversal

En cada fase: `npm run test` + `typecheck` + `lint` verdes antes de commit; commits
atómicos por tarea (conventional commits); la Fase N no arranca si el checkpoint de
la N-1 no está verificado.
