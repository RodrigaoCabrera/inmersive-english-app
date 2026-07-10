# Spec: Immersive English — Web app 3D gamificada para aprender inglés

**Estado:** v1 aprobada (2026-07-10)

## Objective

Construir una web app single-player donde el usuario aprende inglés explorando un
mundo 3D (Three.js). El mundo está dividido en **zonas mapeadas a los niveles CEFR
(A1 → C2)**. Dentro de cada zona, NPCs y objetos interactivos disparan **actividades
de inglés** (vocabulario, listening, speaking, gramática). El progreso pedagógico se
gestiona con **repetición espaciada (SM-2)** y desbloquea zonas y contenido nuevo.

**Usuario objetivo:** hispanohablante adulto/adolescente que quiere practicar inglés
de forma lúdica, en navegador de escritorio moderno (Chrome/Edge/Firefox).

**Éxito del MVP:** un jugador puede crear un perfil local, explorar la zona A1,
completar al menos 3 tipos de actividad distintos, escuchar pronunciación (TTS),
practicar speaking (reconocimiento de voz en Chrome/Edge), y al volver otro día el
sistema le re-presenta los ítems que le tocan repasar según SM-2.

### Principios pedagógicos (no negociables)

1. **Repetición espaciada** — algoritmo SM-2 (Anki) sobre cada ítem léxico/gramatical.
2. **Active recall** — las actividades piden producir/reconocer, nunca solo leer.
3. **Feedback inmediato** — cada respuesta se corrige al instante, con explicación.
4. **Input comprensible (i+1)** — el contenido de cada zona usa solo vocabulario del
   nivel actual + una capa del siguiente.
5. **Motivación** — XP, rachas diarias (streaks), logros, progreso visible por zona.

### Actividades como minijuegos jugables

Las actividades **no son formularios de quiz**: son minijuegos dentro del mundo 3D
donde la mecánica de juego expresa el ejercicio pedagógico. Ejemplo canónico
(**Vocabulary Runner**): el personaje maneja un auto que avanza solo; delante
aparecen 3 objetos 3D en escalera (derecha más cerca, medio más atrás, izquierda al
fondo) y una palabra en pantalla (ej. "Car"); el jugador debe atravesar el objeto
que representa la palabra. Acierto → puntos y sigue; error → feedback rojo y sigue
avanzando hasta la meta.

Arquitectura clave: se separa el **ejercicio** (ítem + `EvaluationStrategy`, vive en
`learning/`/`activities/`) de la **presentación minigame** (escena 3D, vive en
`scenes/`). Un mismo ejercicio de vocabulario puede presentarse como runner, como
diálogo con NPC, etc. Los minijuegos son plantillas reutilizables parametrizadas por
contenido.

### Actividades situacionales (role-play cotidiano)

Segundo pilar de la inmersión: **escenarios de la vida real dentro del mapa**.
Ejemplo canónico (**Coffee Shop**, en la ciudad): el jugador entra al local →
recibe un tutorial conceptual (frases clave para pedir un café, con TTS y
explicación) → se acerca a la barra → debe **producir** el pedido escribiendo o
hablando → si acierta (con tolerancia), la escena avanza; si falla, el NPC que
atiende actúa como **instructor**: responde "Did you mean…?" con la frase esperada
más cercana y una explicación, y el jugador reintenta.

Flujo: `Tutorial (input) → Producción (output escrito/hablado) → Feedback correctivo → Éxito`.

**Alcance MVP:** 1 escenario (Coffee Shop, zona A1) con **evaluación cerrada**: se
compara contra un set de frases esperadas con tolerancia (normalización + distancia
de edición + slots de palabras clave). El feedback del instructor elige la frase
esperada más cercana. **Post-MVP:** conversación libre (NLP/LLM) y más escenarios
(supermercado, aeropuerto, hotel, entrevista…) escalando por nivel CEFR.

## Tech Stack

| Capa | Elección |
|---|---|
| Lenguaje | TypeScript (strict) |
| Framework/build | Astro (usa Vite por debajo). Es solo el cascarón: páginas estáticas (landing, juego) e i18n de rutas a futuro. El juego es 100 % client-side; la lógica del juego nunca vive en componentes Astro |
| 3D | Three.js (puro, sin framework de UI) |
| HUD/Menús | HTML/CSS overlay sobre el canvas |
| Audio TTS | Web Speech API — `speechSynthesis` |
| Speaking | Web Speech API — `SpeechRecognition` (degrada con mensaje claro fuera de Chrome/Edge) |
| Persistencia | IndexedDB (vía patrón Repository; localStorage solo para settings) |
| Assets 3D | Low-poly CC0 de Kenney/Quaternius, formato GLTF/GLB (prototipado inicial con primitivas si hace falta) |
| i18n | UI en español por defecto; strings de UI externalizados para soportar el idioma del usuario a futuro. El contenido de aprendizaje es siempre en inglés |
| Tests | Vitest (+ jsdom donde haga falta); Playwright para E2E en fase posterior |
| Contenido | JSON estáticos en `src/content/` (un archivo por nivel CEFR) |

Sin backend en el MVP. Toda la capa de datos pasa por interfaces Repository para
poder enchufar un backend después sin tocar la lógica.

## Commands

```
Dev:    npm run dev           (astro dev)
Build:  npm run build         (astro build)
Test:   npm run test          (vitest run --coverage)
Watch:  npm run test:watch
Lint:   npm run lint          (eslint . --fix)
Types:  npm run typecheck     (astro check && tsc --noEmit)
```

## Project Structure

```
src/
  pages/           → Páginas Astro (cascarón: landing, página del juego)
  core/            → Motor del juego: GameEngine, game loop, EventBus, estados
  scenes/          → Escenas Three.js (mundo, zonas), SceneManager
  entities/        → NPCs, objetos interactivos, jugador (Composite + Factory)
  activities/      → Tipos de actividad y su evaluación (Strategy + Factory)
  learning/        → Dominio pedagógico: SRS (SM-2), ítems, currículo CEFR
  persistence/     → Interfaces Repository + implementación IndexedDB
  ui/              → HUD, menús, diálogos (overlay HTML)
  audio/           → TTS y reconocimiento de voz (adapters sobre Web Speech API)
  content/         → JSON de contenido por nivel (a1.json … c2.json) + schemas
  config/          → Constantes, balance del juego (XP, umbrales)
tests/             → Espeja src/ (tests unitarios e integración)
docs/              → SPEC.md, PLAN.md, TASKS.md, ADRs
```

Archivos chicos y cohesivos: 200–400 líneas típico, 800 máximo.

## Code Style

Comentarios de código **siempre en inglés**. Datos inmutables (nunca mutar, siempre
retornar copias). Validación con schema (Zod) en los bordes (contenido JSON, datos
de IndexedDB, resultados de SpeechRecognition).

### Mapa de patrones de diseño (dónde vive cada uno)

| Patrón | Uso concreto |
|---|---|
| **Singleton** | `GameEngine`, `AudioManager`, `InputManager` — únicos, acceso global controlado |
| **Strategy** | `EvaluationStrategy` por tipo de actividad (multiple choice, dictado, speaking…) y `SchedulingStrategy` (SM-2 hoy, otro algoritmo mañana) |
| **Factory** | `ActivityFactory` crea actividades desde JSON; `EntityFactory` crea NPCs/objetos |
| **Builder** | `ZoneBuilder` arma escenas de zona paso a paso (terreno, NPCs, luces, triggers) |
| **Composite** | Grafo de entidades del mundo (grupos de objetos interactivos) y árbol del currículo (nivel → unidad → ítem) |
| **Observer** | `EventBus` tipado: `activity:completed`, `item:reviewed`, `zone:unlocked`… |
| **State** | Estados del juego: `ExploringState`, `InActivityState`, `PausedState`, `MenuState` |
| **Command** | Input del jugador mapeado a comandos (permite rebinding y testing) |
| **Repository** | `ProgressRepository`, `SrsRepository`, `SettingsRepository` (interfaz + impl IndexedDB + impl in-memory para tests) |
| **Adapter** | `TtsAdapter`, `SpeechRecognitionAdapter` sobre Web Speech API |

Ejemplo del estilo esperado:

```ts
// activities/evaluation/EvaluationStrategy.ts
export interface EvaluationStrategy {
  evaluate(answer: UserAnswer, expected: ActivityTarget): EvaluationResult;
}

// Returns a new result object; never mutates inputs.
export class MultipleChoiceEvaluation implements EvaluationStrategy {
  evaluate(answer: UserAnswer, expected: ActivityTarget): EvaluationResult {
    const isCorrect = answer.optionId === expected.correctOptionId;
    return { isCorrect, feedback: isCorrect ? null : expected.explanation };
  }
}
```

**Regla anti-sobre-ingeniería:** un patrón se usa solo donde resuelve un problema
real de este juego (los de la tabla). No se agregan capas especulativas.

## Testing Strategy

- **Framework:** Vitest. Tests en `tests/` espejando `src/`.
- **TDD** para toda la lógica de dominio: SRS/SM-2, evaluación de actividades,
  progresión/desbloqueo, XP/streaks. Cobertura objetivo: **80 %+ en `learning/`,
  `activities/` y `persistence/`**.
- Render 3D y Web Speech API se aíslan detrás de interfaces (Adapter/Repository) y
  se testean con dobles; no se testea Three.js en unitarios.
- E2E con Playwright en fase post-MVP (flujo: entrar → actividad → progreso guardado).

## Boundaries

- **Always:** correr `test` + `typecheck` antes de cada commit; validar todo JSON de
  contenido con schema al cargar; mantener el dominio pedagógico (`learning/`) libre
  de dependencias de Three.js/DOM; comentarios en inglés; datos inmutables.
- **Ask first:** agregar dependencias nuevas; cambiar el algoritmo SRS; cambiar el
  schema de contenido o de persistencia; agregar backend/servicios externos.
- **Never:** commitear secretos; borrar tests que fallan sin aprobación; acoplar
  `learning/` al motor 3D; poner lógica de juego/dominio en componentes `.astro`;
  assets con licencias no libres.

## Success Criteria (MVP)

1. `npm run dev` levanta el juego; se puede caminar por la zona A1 en 3ra persona a 60 fps en hardware medio.
2. Interactuar con un NPC/objeto lanza una actividad; existen ≥3 tipos: Vocabulary Runner (vocabulario), listening con TTS, y la actividad situacional Coffee Shop (producción escrita y hablada con feedback correctivo del NPC instructor).
3. Cada respuesta actualiza el estado SM-2 del ítem; el estado sobrevive recarga de página (IndexedDB).
4. Al iniciar sesión de juego, los ítems vencidos según SM-2 se re-presentan antes que contenido nuevo.
5. HUD muestra XP, racha diaria y progreso de la zona; completar la zona A1 desbloquea A2.
6. En navegadores sin `SpeechRecognition`, las actividades de speaking se ocultan con aviso claro (sin crash).
7. `npm run test` verde con cobertura ≥80 % en los módulos de dominio; `typecheck` y `lint` sin errores.

## Decisiones tomadas (ex Open Questions)

1. **Estética/assets:** low-poly con assets libres CC0 (Kenney/Quaternius). Se puede prototipar gameplay con primitivas y swapear a assets después (entidades encapsuladas tras Factory/Builder).
2. **Alcance de contenido inicial:** zona A1 completa (~100 ítems) + zona A2 esqueleto; B1–C2 solo definidas en el currículo. Las actividades deben ser minijuegos jugables (ver sección "Actividades como minijuegos jugables").
3. **Idioma de la UI:** español por defecto, con strings externalizados (i18n) para que a futuro la UI use el idioma del usuario. El contenido de aprendizaje es siempre en inglés.
