import { describe, expect, it } from 'vitest';
import { isActivityCompleted } from '../../src/activities/completion';
import { BALANCE } from '../../src/config/balance';

describe('isActivityCompleted', () => {
  it('is false for an empty activity', () => {
    expect(isActivityCompleted({ correct: 0, total: 0 })).toBe(false);
  });

  it('is false below the threshold', () => {
    expect(isActivityCompleted({ correct: 6, total: 10 })).toBe(false);
  });

  it('is true exactly at the threshold', () => {
    const total = 10;
    const correct = BALANCE.completionThreshold * total;
    expect(isActivityCompleted({ correct, total })).toBe(true);
  });

  it('is true above the threshold', () => {
    expect(isActivityCompleted({ correct: 9, total: 10 })).toBe(true);
  });

  it('is true for a perfect score', () => {
    expect(isActivityCompleted({ correct: 5, total: 5 })).toBe(true);
  });
});
