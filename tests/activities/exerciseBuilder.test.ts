import { describe, expect, it } from 'vitest';
import {
  buildChoiceExercises,
  selectObjectItems,
} from '../../src/activities/exerciseBuilder';
import type { LearningItem } from '../../src/learning/items';

function item(id: string, english: string, translation: string): LearningItem {
  return { id, type: 'vocabulary', english, translation, level: 'A1', tags: [] };
}

const pool = [
  item('car', 'car', 'auto'),
  item('dog', 'dog', 'perro'),
  item('house', 'house', 'casa'),
  item('sun', 'sun', 'sol'),
];

describe('buildChoiceExercises', () => {
  it('builds one exercise per target with 3 options including the answer', () => {
    const exercises = buildChoiceExercises([pool[0]!, pool[1]!], pool, () => 0.5);

    expect(exercises).toHaveLength(2);
    const first = exercises[0]!;
    expect(first.itemId).toBe('car');
    expect(first.prompt).toBe('car');
    expect(first.options).toHaveLength(3);
    expect(first.options.map((o) => o.id)).toContain('car');
    expect(first.correctOptionId).toBe('car');
    expect(first.explanation).toBe('"car" = "auto"');
  });

  it('never uses the target item as its own distractor', () => {
    const exercises = buildChoiceExercises([pool[2]!], pool, () => 0.99);
    const ids = exercises[0]!.options.map((o) => o.id);
    expect(new Set(ids).size).toBe(3);
  });

  it('labels options with the translation (meaning), not the English word', () => {
    const exercises = buildChoiceExercises([pool[0]!], pool, () => 0.1);
    const correct = exercises[0]!.options.find((o) => o.id === 'car');
    expect(correct?.label).toBe('auto');
  });

  it('attaches the 3D model of each option when the resolver provides one', () => {
    const exercises = buildChoiceExercises([pool[0]!], pool, () => 0.4, (id) =>
      id === 'car'
        ? { url: '/assets/models/cars/sedan.glb', size: 1.2 }
        : undefined,
    );

    const options = exercises[0]!.options;
    const car = options.find((o) => o.id === 'car');
    expect(car?.assetUrl).toBe('/assets/models/cars/sedan.glb');
    expect(car?.assetSize).toBe(1.2);
    // Options without a model omit the fields entirely (labeled box fallback).
    expect(
      options.filter((o) => o.id !== 'car').every((o) => !('assetUrl' in o)),
    ).toBe(true);
  });

  it('throws when the pool is too small for distractors', () => {
    expect(() =>
      buildChoiceExercises([pool[0]!], pool.slice(0, 2), () => 0.5),
    ).toThrow('at least 3');
  });
});

describe('selectObjectItems (car game content rule)', () => {
  const hasModel = (id: string): boolean => ['car', 'dog', 'house'].includes(id);
  const modeled = [item('car', 'car', 'auto'), item('dog', 'dog', 'perro'), item('house', 'house', 'casa')];
  const abstract = [item('hello', 'hello', 'hola'), item('please', 'please', 'por favor')];

  it('keeps only object-representable words in targets and pool', () => {
    const result = selectObjectItems([...abstract, ...modeled], [...abstract, ...modeled], hasModel);
    expect(result.targets.map((i) => i.id)).toEqual(['car', 'dog', 'house']);
    expect(result.pool.map((i) => i.id)).toEqual(['car', 'dog', 'house']);
  });

  it('falls back to the full selection when a level has no modeled items', () => {
    const result = selectObjectItems(abstract, abstract, hasModel);
    expect(result.targets).toEqual(abstract);
    expect(result.pool).toEqual(abstract);
  });

  it('falls back when there are too few modeled items for 3 options', () => {
    const thin = [modeled[0]!, ...abstract];
    const result = selectObjectItems(thin, thin, hasModel);
    expect(result.pool).toEqual(thin);
  });
});
