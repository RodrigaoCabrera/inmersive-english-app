import type { ReviewGrade } from '../learning/srs/SchedulingStrategy';

/** Game balance knobs. Tune here, never inline in game code. */
export const BALANCE = {
  xp: {
    perfectAnswer: 10, // grade 4-5
    hesitantAnswer: 5, // grade 3
    failedAnswer: 0, // grade 0-2
  },
  session: {
    maxReview: 20,
    maxNew: 10,
  },
} as const;

/** XP awarded for one evaluated answer. */
export function xpForGrade(grade: ReviewGrade): number {
  if (grade >= 4) {
    return BALANCE.xp.perfectAnswer;
  }
  if (grade === 3) {
    return BALANCE.xp.hesitantAnswer;
  }
  return BALANCE.xp.failedAnswer;
}
