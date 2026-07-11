/**
 * Maps learning item ids to the 3D model that embodies their meaning in
 * minigames (the runner shows the object instead of a labeled box).
 * Only unambiguous matches belong here: a wrong-looking object teaches
 * the wrong meaning. Items without a model fall back to labeled boxes.
 */
export const ITEM_MODELS: Readonly<Record<string, string>> = {
  // --- food (Kenney Food Kit) -----------------------------------------
  'a1-apple': '/assets/models/food/apple.glb',
  'a1-bread': '/assets/models/food/bread.glb',
  'a1-cheese': '/assets/models/food/cheese.glb',
  'a1-egg': '/assets/models/food/egg.glb',
  'a1-fish': '/assets/models/food/fish.glb',
  'a1-milk': '/assets/models/food/carton.glb',
  'a1-coffee': '/assets/models/food/cup-coffee.glb',
  'a1-tea': '/assets/models/food/cup-tea.glb',
  'a1-chicken': '/assets/models/food/turkey.glb',
  // --- animals (Quaternius Farm Animals) --------------------------------
  'a1-dog': '/assets/models/animals/pug.glb',
  'a1-cow': '/assets/models/animals/cow.glb',
  'a1-horse': '/assets/models/animals/horse.glb',
  'a1-pig': '/assets/models/animals/pig.glb',
  'a1-sheep': '/assets/models/animals/sheep.glb',
  // --- house & objects (Kenney Furniture Kit) ---------------------------
  'a1-table': '/assets/models/furniture/table.glb',
  'a1-chair': '/assets/models/furniture/chair.glb',
  'a1-bed': '/assets/models/furniture/bedSingle.glb',
  'a1-book': '/assets/models/furniture/books.glb',
  'a1-lamp': '/assets/models/furniture/lampRoundTable.glb',
  'a1-door': '/assets/models/furniture/doorwayFront.glb',
  // --- city (Kenney Car Kit / City Kit) ----------------------------------
  'a1-car': '/assets/models/cars/sedan.glb',
  'a1-house': '/assets/models/suburban/building-type-a.glb',
};
