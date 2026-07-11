import { describe, expect, it } from 'vitest';
import { xpForGrade } from '../../src/config/balance';
import * as progressionModule from '../../src/learning/progression';
import {
  addXp,
  completeLevel,
  INITIAL_PROGRESS,
  recommendedLevel,
} from '../../src/learning/progression';

describe('XP', () => {
  it('awards XP by grade band', () => {
    expect(xpForGrade(5)).toBe(10);
    expect(xpForGrade(4)).toBe(10);
    expect(xpForGrade(3)).toBe(5);
    expect(xpForGrade(2)).toBe(0);
  });

  it('accumulates XP immutably and ignores negative amounts', () => {
    const progress = addXp(INITIAL_PROGRESS, 10);
    expect(progress.xp).toBe(10);
    expect(INITIAL_PROGRESS.xp).toBe(0);
    expect(addXp(progress, -5).xp).toBe(10);
  });
});

describe('isLevelComplete', () => {
  const items = [{ id: 'a' }, { id: 'b' }];

  it('is complete only when every item has been studied', () => {
    const { isLevelComplete } = progressionModule;
    expect(isLevelComplete(items, new Map([['a', {}]]))).toBe(false);
    expect(
      isLevelComplete(
        items,
        new Map([
          ['a', {}],
          ['b', {}],
        ]),
      ),
    ).toBe(true);
  });

  it('an empty level is never complete', () => {
    expect(progressionModule.isLevelComplete([], new Map())).toBe(false);
  });
});

describe('level completion and recommendation', () => {
  it('recommends A1 for a fresh player', () => {
    expect(recommendedLevel([])).toBe('A1');
  });

  it('recommends the first level not yet completed', () => {
    expect(recommendedLevel(['A1'])).toBe('A2');
    expect(recommendedLevel(['A1', 'A2', 'B1', 'B2'])).toBe('C1');
  });

  it('recommends the last level once everything is completed', () => {
    expect(recommendedLevel(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'])).toBe('C2');
  });

  it('records level completion once, immutably', () => {
    const done = completeLevel(INITIAL_PROGRESS, 'A1');
    expect(done.completedLevels).toEqual(['A1']);
    expect(completeLevel(done, 'A1')).toBe(done);
    expect(INITIAL_PROGRESS.completedLevels).toEqual([]);
  });
});
