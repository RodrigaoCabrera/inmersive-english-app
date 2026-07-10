import type { EvaluationResult } from '../evaluation/EvaluationStrategy';
import { PhraseMatchEvaluation } from '../evaluation/PhraseMatchEvaluation';
import type { Scenario, TutorialLine } from './Scenario';

export type ScenarioPhase = 'tutorial' | 'production' | 'success';

/**
 * State machine of a situational activity, presentation-agnostic:
 * tutorial (learn the phrases) → production (say/write the request,
 * retrying on failure with "Did you mean…?" feedback) → success.
 */
export class ScenarioFlow {
  private readonly evaluation = new PhraseMatchEvaluation();
  private currentPhase: ScenarioPhase = 'tutorial';
  private tutorialIndex = 0;
  private attemptCount = 0;
  private feedback: string | null = null;

  constructor(readonly scenario: Scenario) {}

  get phase(): ScenarioPhase {
    return this.currentPhase;
  }

  get currentTutorialLine(): TutorialLine | null {
    return this.currentPhase === 'tutorial'
      ? (this.scenario.tutorial[this.tutorialIndex] ?? null)
      : null;
  }

  get attempts(): number {
    return this.attemptCount;
  }

  /** Instructor feedback from the last failed attempt, if any. */
  get lastFeedback(): string | null {
    return this.feedback;
  }

  /** Shows the next tutorial phrase, or moves on to production. */
  advanceTutorial(): void {
    if (this.currentPhase !== 'tutorial') {
      return;
    }
    if (this.tutorialIndex + 1 < this.scenario.tutorial.length) {
      this.tutorialIndex += 1;
    } else {
      this.currentPhase = 'production';
    }
  }

  /**
   * Evaluates one production attempt. On failure the flow stays in
   * production and stores the corrective feedback; on success it moves to
   * `success`. Needing retries caps the SRS grade at 3 (hesitant recall).
   */
  submitAttempt(text: string): EvaluationResult {
    if (this.currentPhase !== 'production') {
      throw new Error(`Cannot submit an attempt during ${this.currentPhase}`);
    }
    this.attemptCount += 1;
    const result = this.evaluation.evaluate({ text }, this.scenario.target);

    if (!result.isCorrect) {
      this.feedback = result.feedback;
      return result;
    }

    this.currentPhase = 'success';
    this.feedback = null;
    return this.attemptCount > 1 ? { ...result, grade: 3 } : result;
  }
}
