# Spec — Landing profesional + onboarding de personalización

Aprobado por Rodrigo (2026-07-11) vía preguntas directas. Reemplaza el
`MainMenu` minimalista que fue rechazado.

## Decisiones de producto (respuestas de Rodrigo)

1. **Forma**: landing scrolleable estilo producto (hero → cómo funciona →
   zonas → actividades → progreso → CTA final). No dashboard.
2. **Personalización antes de jugar** (las 4): nivel inicial de inglés,
   objetivo de estudio, ritmo/calendario, nombre + avatar.
3. **Estética**: juego premium — paleta del mundo Kenney, assets reales
   del juego como protagonistas, no ilustración flat de SaaS.
4. **Alcance de la sesión**: solo landing + onboarding, hasta aprobación
   visual de Rodrigo.

## Requisitos (de [[landing-requirements-rodrigo]])

- Explica de qué va el juego sin necesidad del tutorial in-game.
- Explica mapas/zonas, actividades, cómo se avanza, qué se gana.
- "Vende" la app a un usuario nuevo: landing de producto real.
- Sin rachas ni mecánicas de ansiedad (principio #1): el calendario
  recomendado es el argumento de venta, no el castigo.

## Experiencia

### Usuario nuevo
1. Landing completa con hero 3D (diorama con assets del juego).
2. CTA "Crear mi personaje" → wizard de 4 pasos:
   - Paso 1: nombre + avatar (8 personajes Kenney).
   - Paso 2: nivel inicial (A1/A2/B1+ con descripción en criollo).
   - Paso 3: objetivo (viajar / trabajo / exámenes / conversación).
   - Paso 4: ritmo (días por semana + minutos por sesión).
3. Al terminar → selector de zonas → juego (tutorial in-game se mantiene).

### Usuario retornante (hasCompletedOnboarding)
- Misma landing, pero el hero saluda por nombre, muestra XP y zona
  recomendada, y el CTA pasa a "Continuar jugando" (salta el wizard).
- Puede rehacer la personalización desde un link secundario.

## Arquitectura

- `landing` reemplaza al estado `menu` de la `GameStateMachine`; se
  agrega estado `onboarding` entre landing y `zoneMap`.
- Overlay DOM scrolleable (`position:fixed; overflow-y:auto`), stylesheet
  inyectado una vez (prefijo `ie-`), no cssText inline por elemento.
- `HeroDiorama`: mini escena Three.js propia (renderer chico, alpha) con
  café + calle + auto + personajes girando; `dispose()` al ocultar.
- Perfil persistido extendiendo `PlayerSettings` (zod `.default()` en los
  campos nuevos para migrar registros existentes sin resetear).
- El avatar elegido se pasa a `ExplorationScene` (antes hardcodeado).
- i18n es/en completo; paridad de claves ya la fuerzan los tipos/tests.

## Criterios de aceptación

- [ ] Un usuario nuevo entiende qué es el juego, qué zonas y actividades
      hay y cómo se progresa **solo leyendo la landing**.
- [ ] El wizard captura nombre, avatar, nivel, objetivo y ritmo, y todo
      queda persistido y sobrevive un reload.
- [ ] El avatar elegido es el que se ve en el mundo 3D.
- [ ] Usuario retornante ve su progreso en el hero y entra en 1 click.
- [ ] Settings guardados con el schema viejo no se pierden.
- [ ] test / typecheck / lint / e2e en verde.
- [ ] Aprobación visual de Rodrigo (screenshot o corriendo la app).
