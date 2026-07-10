import type {
  ReviewGrade,
  SchedulingStrategy,
  SrsState,
} from './SchedulingStrategy';

const DAY_MS = 24 * 60 * 60 * 1000;
const INITIAL_EASE = 2.5;
const MIN_EASE = 1.3;

/**
 * SuperMemo SM-2 algorithm (the one popularized by Anki).
 * Reference: https://super-memory.com/english/ol/sm2.htm
 */
export class Sm2Strategy implements SchedulingStrategy {
  initialState(nowMs: number): SrsState {
    return {
      repetition: 0,
      easeFactor: INITIAL_EASE,
      intervalDays: 0,
      dueAtMs: nowMs,
    };
  }

  review(state: SrsState, grade: ReviewGrade, nowMs: number): SrsState {
    const easeFactor = nextEase(state.easeFactor, grade);

    if (grade < 3) {
      // Failed recall: restart repetitions, review again tomorrow.
      return { repetition: 0, easeFactor, intervalDays: 1, dueAtMs: nowMs + DAY_MS };
    }

    const repetition = state.repetition + 1;
    const intervalDays =
      repetition === 1
        ? 1
        : repetition === 2
          ? 6
          : Math.round(state.intervalDays * easeFactor);

    return {
      repetition,
      easeFactor,
      intervalDays,
      dueAtMs: nowMs + intervalDays * DAY_MS,
    };
  }
}

function nextEase(ease: number, grade: ReviewGrade): number {
  const q = grade;
  const updated = ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  return Math.max(MIN_EASE, updated);
}
