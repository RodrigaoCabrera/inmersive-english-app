import { describe, expect, it } from 'vitest';
import { computeAchievements } from '../../src/learning/achievements';
import { INITIAL_PROGRESS } from '../../src/learning/progression';
import type { UnitSummary } from '../../src/learning/roadmap';
import type { SrsState } from '../../src/learning/srs/SchedulingStrategy';

function state(): SrsState {
  return { repetition: 1, easeFactor: 2.5, intervalDays: 1, dueAtMs: 0 };
}

function unit(status: UnitSummary['status']): UnitSummary {
  return { id: 'u', title: 'Unit', status, done: 0, total: 3, dueNow: 0 };
}

describe('computeAchievements', () => {
  it('nothing unlocked for a fresh player', () => {
    const achievements = computeAchievements(INITIAL_PROGRESS, new Map(), []);
    expect(achievements.every((a) => !a.unlocked)).toBe(true);
  });

  it('unlocks firstActivity once any item has SRS state', () => {
    const states = new Map([['a', state()]]);
    const achievements = computeAchievements(INITIAL_PROGRESS, states, []);
    expect(achievements.find((a) => a.id === 'firstActivity')?.unlocked).toBe(
      true,
    );
  });

  it('unlocks unitMastered once any unit reaches mastered status', () => {
    const achievements = computeAchievements(INITIAL_PROGRESS, new Map(), [
      unit('inProgress'),
      unit('mastered'),
    ]);
    expect(achievements.find((a) => a.id === 'unitMastered')?.unlocked).toBe(
      true,
    );
  });

  it('unlocks levelCompleted once any level is completed', () => {
    const progress = { ...INITIAL_PROGRESS, completedLevels: ['A1'] as const };
    const achievements = computeAchievements(progress, new Map(), []);
    expect(
      achievements.find((a) => a.id === 'levelCompleted')?.unlocked,
    ).toBe(true);
  });
});
