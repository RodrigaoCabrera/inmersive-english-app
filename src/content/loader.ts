import type { Scenario } from '../activities/situational/Scenario';
import { CurriculumGroup, CurriculumUnit } from '../learning/curriculum';
import type { CefrLevel, LearningItem } from '../learning/items';
import a1Raw from './a1.json';
import a2Raw from './a2.json';
import coffeeShopRaw from './scenarios/coffee-shop.json';
import {
  levelContentSchema,
  scenarioContentSchema,
  type LevelContent,
} from './schema';

export interface LoadedContent {
  /** Whole curriculum tree: root → level → unit → items. */
  readonly curriculum: CurriculumGroup;
  readonly levelGroups: ReadonlyMap<CefrLevel, CurriculumGroup>;
  readonly itemsByLevel: ReadonlyMap<CefrLevel, readonly LearningItem[]>;
  readonly scenarios: ReadonlyMap<string, Scenario>;
}

/**
 * Parses and validates every content file, building the curriculum
 * composite. Throws with a clear message on any invalid or inconsistent
 * content (bad shape, duplicate ids, scenario pointing at missing items).
 */
export function loadContent(): LoadedContent {
  const levels = [a1Raw, a2Raw].map((raw) => levelContentSchema.parse(raw));

  const levelGroups = new Map<CefrLevel, CurriculumGroup>();
  const itemsByLevel = new Map<CefrLevel, readonly LearningItem[]>();
  const seenIds = new Set<string>();

  for (const level of levels) {
    const { group, items } = buildLevel(level);
    for (const item of items) {
      if (seenIds.has(item.id)) {
        throw new Error(`Duplicate item id in content: "${item.id}"`);
      }
      seenIds.add(item.id);
    }
    levelGroups.set(level.level, group);
    itemsByLevel.set(level.level, items);
  }

  const scenarios = new Map<string, Scenario>();
  for (const raw of [coffeeShopRaw]) {
    const scenario = scenarioContentSchema.parse(raw);
    if (!seenIds.has(scenario.itemId)) {
      throw new Error(
        `Scenario "${scenario.id}" trains unknown item "${scenario.itemId}"`,
      );
    }
    scenarios.set(scenario.id, scenario);
  }

  return {
    curriculum: new CurriculumGroup('root', 'Curriculum', [
      ...levelGroups.values(),
    ]),
    levelGroups,
    itemsByLevel,
    scenarios,
  };
}

function buildLevel(content: LevelContent): {
  group: CurriculumGroup;
  items: readonly LearningItem[];
} {
  const units = content.units.map(
    (unit) =>
      new CurriculumUnit(
        unit.id,
        unit.title,
        unit.items.map((item) => ({ ...item, level: content.level })),
      ),
  );
  const group = new CurriculumGroup(
    content.level.toLowerCase(),
    content.title,
    units,
  );
  return { group, items: group.collectItems() };
}
