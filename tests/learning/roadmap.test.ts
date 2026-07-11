import { describe, expect, it } from 'vitest';
import { CurriculumUnit } from '../../src/learning/curriculum';
import type { LearningItem } from '../../src/learning/items';
import { summarizeUnit } from '../../src/learning/roadmap';
import type { SrsState } from '../../src/learning/srs/SchedulingStrategy';

const NOW = 1_700_000_000_000;

function item(id: string): LearningItem {
  return { id, type: 'vocabulary', english: id, translation: id, level: 'A1', tags: [] };
}

function state(dueAtMs: number): SrsState {
  return { repetition: 1, easeFactor: 2.5, intervalDays: 1, dueAtMs };
}

describe('summarizeUnit', () => {
  const unit = new CurriculumUnit('food', 'Food', [item('a'), item('b'), item('c')]);

  it('is notStarted when nothing has been studied', () => {
    const summary = summarizeUnit(unit, new Map(), NOW);
    expect(summary).toEqual({
      id: 'food',
      title: 'Food',
      status: 'notStarted',
      done: 0,
      total: 3,
      dueNow: 0,
    });
  });

  it('is inProgress when some but not all items are studied', () => {
    const states = new Map([['a', state(NOW)]]);
    const summary = summarizeUnit(unit, states, NOW);
    expect(summary.status).toBe('inProgress');
    expect(summary.done).toBe(1);
  });

  it('is mastered when every item has been studied', () => {
    const states = new Map([
      ['a', state(NOW)],
      ['b', state(NOW)],
      ['c', state(NOW)],
    ]);
    const summary = summarizeUnit(unit, states, NOW);
    expect(summary.status).toBe('mastered');
    expect(summary.done).toBe(3);
  });

  it('counts only items due at or before now as dueNow', () => {
    const states = new Map([
      ['a', state(NOW - 1)], // due
      ['b', state(NOW + 1)], // not due yet
    ]);
    const summary = summarizeUnit(unit, states, NOW);
    expect(summary.dueNow).toBe(1);
  });
});
