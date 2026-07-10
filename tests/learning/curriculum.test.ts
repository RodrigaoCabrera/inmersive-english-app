import { describe, expect, it } from 'vitest';
import { CurriculumGroup, CurriculumUnit } from '../../src/learning/curriculum';
import { nextLevel, type LearningItem } from '../../src/learning/items';

function item(id: string, english: string): LearningItem {
  return {
    id,
    type: 'vocabulary',
    english,
    translation: `${english}-es`,
    level: 'A1',
    tags: [],
  };
}

const greetings = new CurriculumUnit('a1-greetings', 'Greetings', [
  item('hello', 'hello'),
  item('goodbye', 'goodbye'),
]);
const food = new CurriculumUnit('a1-food', 'Food', [item('coffee', 'coffee')]);
const levelA1 = new CurriculumGroup('a1', 'Level A1', [greetings, food]);
const curriculum = new CurriculumGroup('root', 'Curriculum', [levelA1]);

describe('curriculum composite', () => {
  it('counts items across the whole tree', () => {
    expect(curriculum.itemCount()).toBe(3);
    expect(levelA1.itemCount()).toBe(3);
    expect(greetings.itemCount()).toBe(2);
  });

  it('collects items in curriculum order', () => {
    expect(curriculum.collectItems().map((i) => i.id)).toEqual([
      'hello',
      'goodbye',
      'coffee',
    ]);
  });

  it('finds an item by id anywhere in the tree', () => {
    expect(curriculum.findItem('coffee')?.english).toBe('coffee');
    expect(curriculum.findItem('missing')).toBeUndefined();
  });

  it('exposes group children for navigation', () => {
    expect(levelA1.getChildren().map((c) => c.id)).toEqual([
      'a1-greetings',
      'a1-food',
    ]);
  });
});

describe('nextLevel', () => {
  it('advances through CEFR levels and stops at C2', () => {
    expect(nextLevel('A1')).toBe('A2');
    expect(nextLevel('B2')).toBe('C1');
    expect(nextLevel('C2')).toBeNull();
  });
});
