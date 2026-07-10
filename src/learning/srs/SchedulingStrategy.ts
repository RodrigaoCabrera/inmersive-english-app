/** Review quality, SM-2 scale: 0 (blackout) to 5 (perfect recall). */
export type ReviewGrade = 0 | 1 | 2 | 3 | 4 | 5;

/** Per-item spaced-repetition state. Immutable; times are epoch milliseconds. */
export interface SrsState {
  readonly repetition: number;
  readonly easeFactor: number;
  readonly intervalDays: number;
  readonly dueAtMs: number;
}

/**
 * Strategy pattern: the scheduling algorithm is swappable (SM-2 today,
 * FSRS or others later) without touching the rest of the learning domain.
 */
export interface SchedulingStrategy {
  /** State for an item never reviewed before: due immediately. */
  initialState(nowMs: number): SrsState;
  /** Returns the next state after a review. Never mutates `state`. */
  review(state: SrsState, grade: ReviewGrade, nowMs: number): SrsState;
}
