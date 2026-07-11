/**
 * Catalog of shipped Kenney CC0 models (public/assets/models/).
 * Scales convert each pack's units to our world (player ≈ 1.8 m tall).
 */
export const MODELS = {
  characters: {
    player: '/assets/models/chars/character-male-a.glb',
    barista: '/assets/models/chars/character-female-a.glb',
    runnerCoach: '/assets/models/chars/character-male-c.glb',
    listeningCoach: '/assets/models/chars/character-female-c.glb',
  },
  buildings: {
    cafe: '/assets/models/commercial/cafe.glb',
    shop: '/assets/models/commercial/building-d.glb',
    houseA: '/assets/models/suburban/building-type-a.glb',
    houseE: '/assets/models/suburban/building-type-e.glb',
    houseH: '/assets/models/suburban/building-type-h.glb',
    houseM: '/assets/models/suburban/building-type-m.glb',
    houseQ: '/assets/models/suburban/building-type-q.glb',
  },
  props: {
    wheelchair: '/assets/models/chars/wheelchair.glb',
    treeLarge: '/assets/models/suburban/tree-large.glb',
    treeSmall: '/assets/models/suburban/tree-small.glb',
    fenceLow: '/assets/models/suburban/fence-low.glb',
    planter: '/assets/models/suburban/planter.glb',
  },
  vehicles: {
    sedan: '/assets/models/cars/sedan.glb',
    taxi: '/assets/models/cars/taxi.glb',
    van: '/assets/models/cars/van.glb',
  },
  roads: {
    straight: '/assets/models/roads/road-straight.glb',
    bend: '/assets/models/roads/road-bend.glb',
    crossroad: '/assets/models/roads/road-crossroad.glb',
    end: '/assets/models/roads/road-end.glb',
  },
} as const;

/** Uniform scale per pack family (tuned against measured model sizes). */
export const MODEL_SCALE = {
  character: 2.5, // mini characters are ~0.67 units tall → ≈1.7 m
  suburban: 5,
  commercial: 5,
  vehicle: 1.6,
  // Same "City Kit" family and native tile size as suburban.
  road: 5,
} as const;
