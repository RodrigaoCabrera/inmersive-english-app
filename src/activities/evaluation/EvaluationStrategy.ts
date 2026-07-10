import type { ReviewGrade } from '../../learning/srs/SchedulingStrategy';

/**
 * Outcome of evaluating a user answer. `grade` feeds the SRS scheduler,
 * bridging gameplay results with spaced repetition.
 */
export interface EvaluationResult {
  readonly isCorrect: boolean;
  readonly grade: ReviewGrade;
  /** User-facing explanation when the answer was wrong (or null). */
  readonly feedback: string | null;
}

/**
 * Strategy pattern: each activity type evaluates answers differently
 * (choice, phrase production, speech...) behind one interface.
 * `TAnswer`/`TTarget` are the activity-specific answer and expected shapes.
 */
export interface EvaluationStrategy<TAnswer, TTarget> {
  evaluate(answer: TAnswer, target: TTarget): EvaluationResult;
}
