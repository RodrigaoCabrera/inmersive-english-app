import { CurriculumUnit } from '../learning/curriculum';
import type { LearningItem } from '../learning/items';

/**
 * Temporary A1 vocabulary until real JSON content lands in Phase 8.
 * Kept as data so the swap to schema-validated JSON is mechanical.
 */
function item(id: string, english: string, translation: string): LearningItem {
  return {
    id: `a1-${id}`,
    type: 'vocabulary',
    english,
    translation,
    level: 'A1',
    tags: ['basics'],
  };
}

export const DEMO_ITEMS: readonly LearningItem[] = [
  item('car', 'car', 'auto'),
  item('dog', 'dog', 'perro'),
  item('cat', 'cat', 'gato'),
  item('house', 'house', 'casa'),
  item('apple', 'apple', 'manzana'),
  item('water', 'water', 'agua'),
  item('book', 'book', 'libro'),
  item('sun', 'sun', 'sol'),
  item('milk', 'milk', 'leche'),
  item('bread', 'bread', 'pan'),
  item('chair', 'chair', 'silla'),
  item('door', 'door', 'puerta'),
];

export const DEMO_UNIT = new CurriculumUnit(
  'a1-basics',
  'A1 Basics',
  DEMO_ITEMS,
);
