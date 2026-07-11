# Backlog — próxima sesión

Feedback de Rodrigo (2026-07-11) tras jugar el MVP. Estos son los epics para
la próxima iteración, en orden de prioridad sugerido. Antes de implementar:
pasar por spec/plan como en el MVP (las decisiones de diseño abajo ya están
tomadas, no re-preguntar).

## Decisiones de diseño ya tomadas

1. **Sin rachas.** Las rachas generan ansiedad, no compromiso real. Se
   reemplazan por un **calendario recomendado de actividades** y un
   **roadmap de conceptos** a adquirir para completar el nivel de inglés.
   (Eliminar `streak` del HUD y de la progresión visible; el dato SM-2 de
   "cuándo tocar repasar" se mantiene, es la base del calendario.)
2. **Zonas sin candado.** Todas las zonas visibles y accesibles; el juego
   **recomienda** la zona según el nivel del usuario, no bloquea. Reemplaza
   el sistema actual de `isLevelUnlocked` + mensaje 🔒.
3. **El juego del auto solo entrena palabras representables con objetos**
   (ya implementado: `selectObjectItems`). Las abstractas (saludos, acciones,
   colores…) van a otros tipos de actividad (situacionales, diálogos).

## Epic 1 — Onboarding y landing

Hoy el juego no se entiende: no hay explicación de qué hacer.

- Landing previa al juego **con la estética del juego** (no una web aparte).
- Tutorial de primera vez: qué es cada NPC, cómo moverse, qué es una
  actividad, qué significa el progreso.
- La landing es la **notebook del jugador** (ver Epic 3).

## Epic 2 — Selección de zonas

- Pantalla/mapa de zonas antes de entrar: se ven **todas** las zonas
  (A1…C2), con la **recomendada** destacada según el nivel del usuario.
- Sin bloqueos; indicador de progreso por zona.
- Reemplaza los portales van/taxi como único medio de viaje (pueden quedar
  como fast-travel dentro del mundo).

## Epic 3 — Notebook del jugador (hub)

Dispositivo in-game (una notebook/laptop) que al ingresar muestra:

- **Actividades**: pendientes, recomendadas hoy, historial.
- **Calendario**: repasos programados por SM-2 presentados como agenda
  ("hoy te tocan 12 repasos de comida"), sin presión de racha.
- **Roadmap**: conceptos del nivel (unidades del currículo) con estado
  (no visto / en progreso / dominado) y qué falta para completar el nivel.
- **Logros**: hitos reales (primera actividad, unidad dominada, nivel
  completado), no contadores de días.

## Epic 4 — Mapa estilo ciudad (GTA-like, salvando distancias)

**Estado (2026-07-11):** pack de assets ya vendorizado
(`public/assets/models/roads/`, 4 piezas: straight/bend/crossroad/end +
`MODELS.roads` en `models.ts`) y el espaciado correcto entre piezas ya
verificado (4 unidades de mundo, con `MODEL_SCALE.road = 5`). Se probó
poner una tira de 4 piezas suelta en A1 y **no funcionó como diseño**: una
calle aislada en medio de un campo abierto, sin conexión a casas ni
veredas, no se lee como "ciudad" — se revirtió (no quedó en zones.ts).

Falta el trabajo real de esta epic, que es más grande que "pegar piezas":
- Diseñar una grilla de calles real y **reubicar las casas existentes**
  para que queden alineadas a esa grilla (hoy están puestas orgánicamente).
- Veredas conectando las manzanas (City Kit Suburban tiene piezas
  `driveway/path` sin vendorizar todavía).
- Minimapa o indicadores que **guíen al usuario** hacia la actividad
  recomendada (marcador sobre el NPC, flecha o path).
- Más vida: autos estacionados, props urbanos.

Recomendación: abordar con `spec-driven-development`/plan dedicado antes
de tocar zones.ts, iterando con capturas reales (`playwright-cli`) en
cada paso — no asumir posiciones a ciegas.

## Epic 5 — Actividades con umbral de completitud

- Cada actividad define un **% de acierto mínimo** para considerarse
  completa (config en `balance.ts`, p. ej. 70 %).
- No alcanzarlo = la actividad queda "intentada", se recomienda repetirla;
  el SRS igual registra cada respuesta individual.
- El roadmap (Epic 3) usa esto: una unidad se domina completando sus
  actividades, no solo viéndolas.

## Epic 6 — Actividades complejas por nivel

La complejidad debe escalar en **acciones**, no solo en contenido:

- A1: pedir un café (cliente, ya existe).
- A2+: **trabajar de mesero** en el mismo café: el juego lo guía por tareas
  (recibir clientes, tomar pedidos, llevarlos a la barra, cobrar), cada
  paso con producción de inglés. La plantilla `SituationalActivity` debe
  evolucionar a una secuencia de tareas con roles.
- Patrón: mismo escenario físico, rol distinto según nivel.

## Deuda técnica arrastrada

- Interior del Coffee Shop con primitivas (Furniture Kit ya descargado).
- ~15 ítems concretos sin modelo (cat, bird, duck, rabbit, bear, bus,
  train, bicycle, phone, key, clock, ropa) — curar de poly.pizza.
- Migración de datos IndexedDB entre versiones de schema.
