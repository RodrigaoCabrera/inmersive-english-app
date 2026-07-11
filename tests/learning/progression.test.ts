import { describe, expect, it } from 'vitest';
import { xpForGrade } from '../../src/config/balance';
import * as progressionModule from '../../src/learning/progression';
import {
  addXp,
  completeLevel,
  INITIAL_PROGRESS,
  isLevelUnlocked,
  recordActivity,
  type StreakState,
} from '../../src/learning/progression';

const DAY_MS = 24 * 60 * 60 * 1000;
// Midday UTC so day-boundary arithmetic in tests is unambiguous.
const NOW = Math.floor(1_700_000_000_000 / DAY_MS) * DAY_MS + DAY_MS / 2;

describe('recordActivity (daily streak)', () => {
  it('starts a streak on first activity', () => {
    const streak = recordActivity(INITIAL_PROGRESS.streak, NOW);
    expect(streak.current).toBe(1);
  });

  it('keeps the streak unchanged for a same-day repeat', () => {
    const once = recordActivity(INITIAL_PROGRESS.streak, NOW);
    const twice = recordActivity(once, NOW + 60_000);
    expect(twice).toBe(once);
  });

  it('extends the streak on a consecutive day', () => {
    const day1 = recordActivity(INITIAL_PROGRESS.streak, NOW);
    const day2 = recordActivity(day1, NOW + DAY_MS);
    expect(day2.current).toBe(2);
  });

  it('resets to 1 after skipping a day', () => {
    const longStreak: StreakState = {
      current: 7,
      lastActiveDay: Math.floor(NOW / DAY_MS),
    };
    const afterGap = recordActivity(longStreak, NOW + 2 * DAY_MS);
    expect(afterGap.current).toBe(1);
  });
});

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

describe('level completion and unlocking', () => {
  it('A1 is always unlocked', () => {
    expect(isLevelUnlocked('A1', [])).toBe(true);
  });

  it('a level unlocks only when the previous one is completed', () => {
    expect(isLevelUnlocked('A2', [])).toBe(false);
    expect(isLevelUnlocked('A2', ['A1'])).toBe(true);
    expect(isLevelUnlocked('C2', ['A1', 'A2', 'B1', 'B2'])).toBe(false);
    expect(isLevelUnlocked('C2', ['A1', 'A2', 'B1', 'B2', 'C1'])).toBe(true);
  });

  it('records level completion once, immutably', () => {
    const done = completeLevel(INITIAL_PROGRESS, 'A1');
    expect(done.completedLevels).toEqual(['A1']);
    expect(completeLevel(done, 'A1')).toBe(done);
    expect(INITIAL_PROGRESS.completedLevels).toEqual([]);
  });
});
