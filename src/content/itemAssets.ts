/**
 * Maps learning item ids to the 3D model that embodies their meaning in
 * minigames (the runner shows the object instead of a labeled box).
 * Only unambiguous matches belong here: a wrong-looking object teaches
 * the wrong meaning. Items without a model fall back to labeled boxes.
 */
export interface ItemModel {
  readonly url: string;
  /** Gate display size in meters (default 1.7). Relative size carries
   * meaning: a boy must read smaller than a man. */
  readonly size?: number;
}

export const ITEM_MODELS: Readonly<Record<string, ItemModel>> = {
  // --- food (Kenney Food Kit) -----------------------------------------
  'a1-apple': { url: '/assets/models/food/apple.glb' },
  'a1-bread': { url: '/assets/models/food/bread.glb' },
  'a1-cheese': { url: '/assets/models/food/cheese.glb' },
  'a1-egg': { url: '/assets/models/food/egg.glb' },
  'a1-fish': { url: '/assets/models/food/fish.glb' },
  'a1-milk': { url: '/assets/models/food/carton.glb' },
  'a1-coffee': { url: '/assets/models/food/cup-coffee.glb' },
  'a1-tea': { url: '/assets/models/food/cup-tea.glb' },
  'a1-chicken': { url: '/assets/models/food/turkey.glb' },
  'a1-water': { url: '/assets/models/food/glass.glb' },
  'a1-cup': { url: '/assets/models/food/cup.glb' },
  // --- animals (Quaternius Farm Animals) --------------------------------
  'a1-dog': { url: '/assets/models/animals/pug.glb' },
  'a1-cow': { url: '/assets/models/animals/cow.glb' },
  'a1-horse': { url: '/assets/models/animals/horse.glb' },
  'a1-pig': { url: '/assets/models/animals/pig.glb' },
  'a1-sheep': { url: '/assets/models/animals/sheep.glb' },
  // --- people (Kenney Mini Characters; kids read smaller) ---------------
  'a1-man': { url: '/assets/models/chars/character-male-b.glb' },
  'a1-woman': { url: '/assets/models/chars/character-female-b.glb' },
  'a1-boy': { url: '/assets/models/chars/character-male-f.glb', size: 1.15 },
  'a1-girl': { url: '/assets/models/chars/character-female-f.glb', size: 1.15 },
  // --- house & objects (Kenney Furniture Kit) ---------------------------
  'a1-table': { url: '/assets/models/furniture/table.glb' },
  'a1-chair': { url: '/assets/models/furniture/chair.glb' },
  'a1-bed': { url: '/assets/models/furniture/bedSingle.glb' },
  'a1-book': { url: '/assets/models/furniture/books.glb' },
  'a1-lamp': { url: '/assets/models/furniture/lampRoundTable.glb' },
  'a1-door': { url: '/assets/models/furniture/doorwayFront.glb' },
  'a1-window': { url: '/assets/models/furniture/wallWindow.glb' },
  // --- city (Kenney Car Kit / City Kit) ----------------------------------
  'a1-car': { url: '/assets/models/cars/sedan.glb' },
  'a1-house': { url: '/assets/models/suburban/building-type-a.glb' },
};
