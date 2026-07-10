import type {
  EvaluationResult,
  EvaluationStrategy,
} from './EvaluationStrategy';

export interface ChoiceAnswer {
  readonly optionId: string;
}

export interface ChoiceTarget {
  readonly correctOptionId: string;
  /** Shown as feedback when the player picks the wrong option. */
  readonly explanation: string;
}

/**
 * Pick-the-correct-option evaluation (e.g. Vocabulary Runner: drive
 * through the object that matches the word).
 */
export class ChoiceEvaluation
  implements EvaluationStrategy<ChoiceAnswer, ChoiceTarget>
{
  evaluate(answer: ChoiceAnswer, target: ChoiceTarget): EvaluationResult {
    const isCorrect = answer.optionId === target.correctOptionId;
    return isCorrect
      ? { isCorrect: true, grade: 5, feedback: null }
      : { isCorrect: false, grade: 2, feedback: target.explanation };
  }
}
