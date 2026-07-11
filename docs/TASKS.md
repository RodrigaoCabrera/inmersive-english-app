# Tasks — Immersive English

**Basado en:** `docs/SPEC.md` v1 + `docs/PLAN.md`
Orden = dependencia. Cada tarea termina con `test` + `typecheck` + `lint` verdes y un commit atómico.

## Fase 0 — Scaffolding

- [x] **T0.1** Inicializar proyecto Vite + TS strict + ESLint + Vitest
  - Acceptance: `dev/build/test/lint/typecheck` corren verdes; estructura de carpetas de la spec creada; `.gitignore` correcto
  - Verify: correr los 5 scripts
  - Files: `package.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, estructura `src/`
- [x] **T0.2** Canvas Three.js con cubo girando (smoke test del pipeline 3D)
  - Acceptance: `npm run dev` muestra un cubo animado a 60 fps
  - Verify: manual en navegador
  - Files: `index.html`, `src/main.ts`, `src/scenes/BootScene.ts`

## Fase 1 — Dominio pedagógico (TDD, sin 3D)

- [x] **T1.1** Modelo `LearningItem` + currículo CEFR como Composite (nivel → unidad → ítem)
  - Acceptance: se puede recorrer el árbol, contar ítems por nivel, buscar por id
  - Verify: tests unitarios
  - Files: `src/learning/items.ts`, `src/learning/curriculum.ts`, tests
- [x] **T1.2** `SchedulingStrategy` + implementación SM-2
  - Acceptance: intervalos/ease/repeticiones coinciden con casos de referencia de Anki (incluye lapses)
  - Verify: tests contra tabla de casos conocidos
  - Files: `src/learning/srs/SchedulingStrategy.ts`, `src/learning/srs/Sm2Strategy.ts`, tests
- [x] **T1.3** `SessionPlanner`: vencidos primero, luego contenido nuevo (i+1)
  - Acceptance: dado un set de estados SRS y una fecha, retorna la cola correcta y limitada
  - Verify: tests unitarios (fechas inyectadas, sin `Date.now()` directo)
  - Files: `src/learning/SessionPlanner.ts`, tests
- [x] **T1.4** `EvaluationStrategy` + `ChoiceEvaluation` (selección de objeto correcto)
  - Acceptance: interfaz estable; evaluación inmutable con feedback
  - Verify: tests unitarios
  - Files: `src/activities/evaluation/*.ts`, tests
- [x] **T1.5** XP, rachas diarias y reglas de desbloqueo de zonas (funciones puras)
  - Acceptance: racha se corta al saltar un día; A1 completa desbloquea A2; XP según config
  - Verify: tests unitarios
  - Files: `src/learning/progression.ts`, `src/config/balance.ts`, tests
- [x] **T1.6** `PhraseMatchEvaluation` para actividades situacionales
  - Acceptance: normaliza (mayúsculas, puntuación), tolera errores menores (distancia de edición), exige slots clave; retorna la frase esperada más cercana para el "Did you mean…"
  - Verify: tests con ejemplos reales de errores típicos de hispanohablantes
  - Files: `src/activities/evaluation/PhraseMatchEvaluation.ts`, tests

## Fase 2 — Persistencia

- [x] **T2.1** Interfaces Repository + implementación in-memory
  - Acceptance: `ProgressRepository`, `SrsRepository`, `SettingsRepository`; in-memory usable en tests del dominio
  - Verify: tests de contrato (mismos tests corren contra cualquier impl)
  - Files: `src/persistence/repositories.ts`, `src/persistence/memory/*.ts`, tests
- [x] **T2.2** Implementación IndexedDB con validación Zod y versión de schema
  - Acceptance: pasa los tests de contrato; datos corruptos → reset limpio con warning
  - Verify: tests con `fake-indexeddb`; demo manual de recarga
  - Files: `src/persistence/indexeddb/*.ts`, `src/persistence/schemas.ts`, tests

## Fase 3 — Motor del juego

- [x] **T3.1** `GameEngine` (Singleton) con game loop y delta time
  - Acceptance: update/render desacoplados; loop pausable
  - Verify: tests unitarios (loop simulado)
  - Files: `src/core/GameEngine.ts`, tests
- [x] **T3.2** `EventBus` tipado (Observer)
  - Acceptance: subscribe/unsubscribe/emit type-safe; sin leaks de listeners
  - Verify: tests unitarios
  - Files: `src/core/EventBus.ts`, `src/core/events.ts`, tests
- [x] **T3.3** Máquina de estados: `Menu`, `Exploring`, `InActivity`, `Paused`
  - Acceptance: transiciones válidas definidas; inválidas rechazadas; hooks enter/exit
  - Verify: tests unitarios
  - Files: `src/core/states/*.ts`, tests
- [x] **T3.4** `InputManager` (Singleton) + Command para acciones del jugador
  - Acceptance: teclas mapeadas a comandos; remapeable; testeable sin DOM real
  - Verify: tests unitarios con eventos sintéticos
  - Files: `src/core/input/*.ts`, tests

## Fase 4 — Mundo explorable

- [x] **T4.1** `SceneManager` + carga/descarga de escenas
  - Acceptance: cambiar de escena libera recursos (dispose de geometrías/materiales)
  - Verify: test unitario con dobles + inspección manual de memoria
  - Files: `src/scenes/SceneManager.ts`, tests
- [x] **T4.2** Pipeline de assets GLTF (loader + caché) con fallback a primitivas
  - Acceptance: assets Kenney/Quaternius cargan y se cachean; asset faltante → primitiva placeholder, sin crash
  - Verify: demo manual + test del caché
  - Files: `src/scenes/assets/*.ts`, `public/assets/…`
- [x] **T4.3** `EntityFactory` + grafo de entidades (Composite)
  - Acceptance: NPCs/objetos creados desde descriptores; grupos componibles
  - Verify: tests unitarios
  - Files: `src/entities/*.ts`, tests
- [x] **T4.4** Controlador 3ra persona + cámara + colisiones simples
  - Acceptance: caminar por zona gris-box a 60 fps; no atravesar paredes
  - Verify: manual en navegador
  - Files: `src/entities/player/*.ts`
- [x] **T4.5** `ZoneBuilder` (Builder) + triggers de interacción
  - Acceptance: zona A1 se arma desde descriptor (terreno, NPCs, luces, triggers); acercarse + tecla → evento `activity:requested`
  - Verify: tests del builder + manual
  - Files: `src/scenes/zones/*.ts`, tests

## Fase 5 — Framework de minijuegos + Vocabulary Runner

- [x] **T5.1** Contrato `Minigame` + `ActivityFactory` (JSON → ejercicio → minijuego)
  - Acceptance: un minijuego recibe ejercicios del `SessionPlanner` y reporta `EvaluationResult` vía EventBus
  - Verify: tests con minijuego fake
  - Files: `src/activities/Minigame.ts`, `src/activities/ActivityFactory.ts`, tests
- [x] **T5.2** Vocabulary Runner — escena y mecánica
  - Acceptance: auto avanza solo; olas de 3 objetos en escalera; palabra en HUD; colisión correcta → puntos, incorrecta → flash rojo; meta al final
  - Verify: manual + tests de la lógica de olas/colisión (sin render)
  - Files: `src/scenes/minigames/runner/*.ts`, tests
- [x] **T5.3** Integración Runner ↔ SRS ↔ persistencia
  - Acceptance: partida de 10 palabras A1 actualiza SM-2 por ítem; sobrevive recarga
  - Verify: test de integración + manual
  - Files: wiring en `src/activities/`, tests

## Fase 6 — Audio, voz y Coffee Shop

- [x] **T6.1** `TtsAdapter` + `SpeechRecognitionAdapter` (Adapter) con detección de soporte
  - Acceptance: TTS habla en inglés; sin `SpeechRecognition` → capability flag apagado, sin crash
  - Verify: tests con dobles + manual en Chrome y Firefox
  - Files: `src/audio/*.ts`, tests
- [x] **T6.2** Minijuego de listening (TTS dice, jugador actúa/elige)
  - Acceptance: jugable end-to-end con ítems A1; actualiza SRS
  - Verify: manual + tests de lógica
  - Files: `src/scenes/minigames/listening/*.ts`, tests
- [x] **T6.3** Plantilla `SituationalActivity` + escenario Coffee Shop
  - Acceptance: flujo tutorial → producción (texto o voz) → feedback "Did you mean…" con frase más cercana → reintento → éxito; en Firefox degrada a solo-escrito con aviso
  - Verify: manual + tests del flujo (state machine del escenario)
  - Files: `src/activities/situational/*.ts`, `src/scenes/minigames/coffeeshop/*.ts`, tests

## Fase 7 — UI, HUD e i18n

- [x] **T7.1** Sistema i18n liviano (diccionarios JSON, `es` default)
  - Acceptance: `t('key')` tipado; cambiar idioma no requiere reload
  - Verify: tests unitarios
  - Files: `src/ui/i18n/*.ts`, tests
- [x] **T7.2** HUD (XP, racha, progreso de zona) + menú principal + pantalla de resultados
  - Acceptance: overlay HTML reactivo a eventos del EventBus; ningún string hardcodeado
  - Verify: manual + grep de strings
  - Files: `src/ui/*.ts`, `src/ui/styles/*`

## Fase 8 — Contenido

- [x] **T8.1** Schema Zod del contenido + validación al cargar y en test
  - Acceptance: JSON inválido falla el test de contenido con mensaje claro
  - Verify: test que valida todos los archivos de `src/content/`
  - Files: `src/content/schema.ts`, tests
- [x] **T8.2** Contenido A1 (~100 ítems en unidades temáticas) + Coffee Shop script + esqueleto A2
  - Acceptance: zona A1 completable de punta a punta; A1 completa desbloquea A2
  - Verify: playthrough manual + test de validación
  - Files: `src/content/a1.json`, `src/content/a2.json`, `src/content/scenarios/coffee-shop.json`

## Fase 9 — Pulido y verificación

- [ ] **T9.1** Performance: 60 fps en hardware medio, presupuesto de assets <10 MB para A1
  - Verify: profiling en DevTools; lazy-load por zona
- [ ] **T9.2** E2E Playwright: entrar → runner → progreso persistido tras recarga
  - Verify: `npx playwright test` verde
  - Files: `e2e/*.spec.ts`
- [ ] **T9.3** Verificación final contra los 7 Success Criteria de la spec
  - Verify: checklist con evidencia por criterio
