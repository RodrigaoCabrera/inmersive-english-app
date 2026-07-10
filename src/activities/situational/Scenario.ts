import type { PhraseTarget } from '../evaluation/PhraseMatchEvaluation';

/** One phrase taught during the tutorial, with its conceptual explanation. */
export interface TutorialLine {
  readonly english: string;
  readonly explanation: string;
}

/**
 * Data-driven definition of a situational role-play (order a coffee, buy
 * a ticket...): the NPC teaches key phrases, then the player must produce
 * the request (typing or speaking) and gets corrective feedback.
 */
export interface Scenario {
  readonly id: string;
  /** LearningItem trained by this scenario (feeds the SRS scheduler). */
  readonly itemId: string;
  readonly npcName: string;
  readonly tutorial: readonly TutorialLine[];
  /** Task instruction shown during production (user's language). */
  readonly instruction: string;
  readonly target: PhraseTarget;
  /** NPC reply when the player succeeds. */
  readonly successReply: string;
}
