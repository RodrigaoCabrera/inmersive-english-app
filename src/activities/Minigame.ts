import type { GameScene } from '../scenes/SceneManager';

/** End-of-activity numbers for progression and UI. */
export interface MinigameSummary {
  readonly activityId: string;
  readonly total: number;
  readonly correct: number;
  readonly xpEarned: number;
}

/**
 * A minigame is a GameScene that plays a batch of exercises and reports
 * when it is done. How answers affect SRS/XP is not its concern — that is
 * ActivitySession's job.
 */
export interface Minigame extends GameScene {
  readonly activityId: string;
  onFinished(callback: (summary: MinigameSummary) => void): void;
}
