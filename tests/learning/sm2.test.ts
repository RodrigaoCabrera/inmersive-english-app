import { describe, expect, it } from 'vitest';
import { Sm2Strategy } from '../../src/learning/srs/Sm2Strategy';
import type { ReviewGrade, SrsState } from '../../src/learning/srs/SchedulingStrategy';

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = 1_700_000_000_000;
const sm2 = new Sm2Strategy();

function reviewSequence(grades: ReviewGrade[]): SrsState {
  let state = sm2.initialState(NOW);
  for (const grade of grades) {
    state = sm2.review(state, grade, NOW);
  }
  return state;
}

describe('Sm2Strategy', () => {
  it('starts due immediately with ease 2.5', () => {
    expect(sm2.initialState(NOW)).toEqual({
      repetition: 0,
      easeFactor: 2.5,
      intervalDays: 0,
      dueAtMs: NOW,
    });
  });

  // Canonical SM-2 sequence: perfect answers give intervals 1, 6, then I(n-1)*EF.
  it('follows the reference interval progression for perfect recall (5,5,5)', () => {
    let state = sm2.initialState(NOW);

    state = sm2.review(state, 5, NOW);
    expect(state.intervalDays).toBe(1);
    expect(state.easeFactor).toBeCloseTo(2.6, 5);

    state = sm2.review(state, 5, NOW);
    expect(state.intervalDays).toBe(6);
    expect(state.easeFactor).toBeCloseTo(2.7, 5);

    state = sm2.review(state, 5, NOW);
    // round(6 * 2.8) = 17
    expect(state.intervalDays).toBe(17);
    expect(state.easeFactor).toBeCloseTo(2.8, 5);
    expect(state.repetition).toBe(3);
    expect(state.dueAtMs).toBe(NOW + 17 * DAY_MS);
  });

  it('applies the reference ease deltas per grade', () => {
    // From EF 2.5: q=5 → +0.10, q=4 → 0.00, q=3 → -0.14
    expect(reviewSequence([5]).easeFactor).toBeCloseTo(2.6, 5);
    expect(reviewSequence([4]).easeFactor).toBeCloseTo(2.5, 5);
    expect(reviewSequence([3]).easeFactor).toBeCloseTo(2.36, 5);
  });

  it('resets repetitions on failure and schedules for tomorrow', () => {
    const afterSuccess = reviewSequence([5, 5]);
    const failed = sm2.review(afterSuccess, 1, NOW);

    expect(failed.repetition).toBe(0);
    expect(failed.intervalDays).toBe(1);
    expect(failed.dueAtMs).toBe(NOW + DAY_MS);
    // Ease still drops on failure (q=1 → -0.54).
    expect(failed.easeFactor).toBeCloseTo(2.7 - 0.54, 5);
  });

  it('relearns with interval 1 then 6 after a lapse', () => {
    const relearned = reviewSequence([5, 5, 1, 4, 4]);
    expect(relearned.repetition).toBe(2);
    expect(relearned.intervalDays).toBe(6);
  });

  it('never lets ease drop below 1.3', () => {
    const state = reviewSequence([1, 1, 1, 1, 1]);
    expect(state.easeFactor).toBe(1.3);
  });

  it('does not mutate the previous state', () => {
    const initial = sm2.initialState(NOW);
    const frozen = { ...initial };
    sm2.review(initial, 5, NOW);
    expect(initial).toEqual(frozen);
  });
});
