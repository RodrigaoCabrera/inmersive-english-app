# Verificación del MVP contra los Success Criteria

**Fecha:** 2026-07-11 · **Spec:** `docs/SPEC.md` v1
**Estado global: ✅ 7/7 criterios cumplidos**

| # | Criterio | Estado |
|---|----------|--------|
| 1 | Dev server + zona A1 caminable a 60 fps | ✅ |
| 2 | ≥3 tipos de actividad (Runner, listening, Coffee Shop) | ✅ |
| 3 | SM-2 por ítem, sobrevive recarga (IndexedDB) | ✅ |
| 4 | Ítems vencidos se re-presentan antes que contenido nuevo | ✅ |
| 5 | HUD (XP, racha, progreso) + A1 completa desbloquea A2 | ✅ |
| 6 | Sin SpeechRecognition → speaking degrada sin crash | ✅ |
| 7 | Tests ≥80 % en dominio; typecheck y lint limpios | ✅ |

## Evidencia por criterio

**1. `npm run dev` levanta el juego; zona A1 caminable a 60 fps.**
Medido en Chrome con GPU real (contador de `requestAnimationFrame` sobre 3 s
en el pueblito A1 completo, con sombras): **60.1 fps**. El E2E incluye un piso
de humo en headless (software rendering). Presupuesto de peso: 2.3 MB de
assets (modelos Kenney + texturas) + 0.7 MB de JS ≈ **3 MB**, bajo el
presupuesto de 10 MB para A1.

**2. Interactuar con un NPC lanza una actividad; existen ≥3 tipos.**
Verificado jugando en el navegador: Vocabulary Runner (auto + 3 objetos en
escalera), listening runner (TTS pronuncia el prompt) y Coffee Shop
situacional (tutorial → producción escrita/hablada → feedback "Did you
mean…?" → éxito).

**3. Cada respuesta actualiza SM-2 y sobrevive recarga.**
E2E automatizado (`e2e/criticalFlow.spec.ts`): jugar el runner persiste
estados en IndexedDB y tras `page.reload()` el conteo persiste y el HUD
muestra el progreso. Además: tests de contrato de repositorios, test de
integración runner↔SRS↔persistencia, y validación Zod al leer (dato corrupto
→ reset con warning, sin crash).

**4. Los ítems vencidos según SM-2 se re-presentan antes que contenido nuevo.**
`SessionPlanner` (unit tests): vencidos primero ordenados por atraso, luego
nuevos en orden de currículo, con límites. Observado en vivo (Fase 5): la
segunda partida sirvió solo los 3 ítems nunca vistos porque los 9 de la
primera quedaron agendados para el día siguiente.

**5. HUD muestra XP, racha y progreso; completar A1 desbloquea A2.**
Verificado en navegador: HUD reactivo a eventos (XP/racha actualizan al
completar actividades). Sembrado el estudio de los 119 ítems A1:
`completedLevels: ["A1"]` persistido, portal (van) desbloqueado, viaje a la
zona A2 y su runner sirviendo vocabulario A2 ("PASSPORT"). Portal bloqueado
muestra el mensaje 🔒 correspondiente.

**6. En navegadores sin `SpeechRecognition`, speaking degrada con aviso.**
Verificado en Firefox real (Playwright): la fase de producción del Coffee
Shop no muestra el botón 🎤, muestra el aviso "Tu navegador no soporta
reconocimiento de voz; escribí tu pedido" y permite completar escribiendo.
Unit tests cubren los caminos unsupported/error/silencio de los adapters.

**7. Tests verdes con cobertura ≥80 % en dominio; typecheck y lint sin errores.**
154 tests unitarios/integración + 2 E2E. Cobertura global: **95.6 %
statements / 84 % branches** (los módulos de dominio `learning/`,
`activities/`, `persistence/` entre 91 y 100 %). `astro check`, `tsc` y
`eslint` sin errores.

## Deuda conocida (post-MVP)

- ~~Objetos del Runner: cajas con etiqueta~~ → Resuelto: 22 ítems A1 con
  modelo 3D real (registro `src/content/itemAssets.ts`, Kenney Food/Furniture/
  Car + Quaternius Farm Animals); el resto cae a caja etiquetada.
- Interior del Coffee Shop con primitivas (la escena exterior ya usa modelos).
- Conversación libre en escenarios (NLP/LLM) y más escenarios por nivel.
- Animación de caminar del personaje durante el runner (el auto ya es real).
- Migración de datos IndexedDB entre versiones de schema (hoy: reset limpio).
