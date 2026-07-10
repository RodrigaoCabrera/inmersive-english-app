import { describe, expect, it } from 'vitest';
import { CurriculumGroup, CurriculumUnit } from '../../src/learning/curriculum';
import type { LearningItem } from '../../src/learning/items';
import { SessionPlanner } from '../../src/learning/SessionPlanner';
import type { SrsState } from '../../src/learning/srs/SchedulingStrategy';

const NOW = 1_700_000_000_000;
const DAY_MS = 24 * 60 * 60 * 1000;

function item(id: string): LearningItem {
  return {
    id,
    type: 'vocabulary',
    english: id,
    translation: `${id}-es`,
    level: 'A1',
    tags: [],
  };
}

function stateDueAt(dueAtMs: number): SrsState {
  return { repetition: 1, easeFactor: 2.5, intervalDays: 1, dueAtMs };
}

const curriculum = new CurriculumGroup('root', 'Curriculum', [
  new CurriculumUnit('u1', 'Unit 1', [item('a'), item('b'), item('c')]),
  new CurriculumUnit('u2', 'Unit 2', [item('d'), item('e')]),
]);
const planner = new SessionPlanner(curriculum);
const limits = { maxReview: 10, maxNew: 10 };

describe('SessionPlanner', () => {
  it('puts due items in review, most overdue first', () => {
    const states = new Map<string, SrsState>([
      ['a', stateDueAt(NOW - DAY_MS)],
      ['b', stateDueAt(NOW - 3 * DAY_MS)],
      ['c', stateDueAt(NOW + DAY_MS)], // not due yet
    ]);

    const plan = planner.plan(states, NOW, limits);

    expect(plan.review.map((i) => i.id)).toEqual(['b', 'a']);
  });

  it('offers unseen items as fresh content in curriculum order', () => {
    const states = new Map<string, SrsState>([['a', stateDueAt(NOW)]]);

    const plan = planner.plan(states, NOW, limits);

    expect(plan.fresh.map((i) => i.id)).toEqual(['b', 'c', 'd', 'e']);
  });

  it('excludes seen-but-not-due items from both queues', () => {
    const states = new Map<string, SrsState>([['a', stateDueAt(NOW + DAY_MS)]]);

    const plan = planner.plan(states, NOW, limits);

    expect(plan.review).toEqual([]);
    expect(plan.fresh.map((i) => i.id)).toEqual(['b', 'c', 'd', 'e']);
  });

  it('respects session limits', () => {
    const states = new Map<string, SrsState>([
      ['a', stateDueAt(NOW - DAY_MS)],
      ['b', stateDueAt(NOW - 2 * DAY_MS)],
    ]);

    const plan = planner.plan(states, NOW, { maxReview: 1, maxNew: 2 });

    expect(plan.review.map((i) => i.id)).toEqual(['b']);
    expect(plan.fresh.map((i) => i.id)).toEqual(['c', 'd']);
  });
});
