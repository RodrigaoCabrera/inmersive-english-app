import { BALANCE } from '../config/balance';
import type { MinigameSummary } from './Minigame';

/**
 * Whether an activity's score clears the minimum threshold to count as
 * mastered. Below it, the activity stays "attempted" and should be
 * recommended again — every individual answer is still persisted to SRS
 * regardless of this outcome.
 */
export function isActivityCompleted(
  summary: Pick<MinigameSummary, 'correct' | 'total'>,
): boolean {
  if (summary.total === 0) {
    return false;
  }
  return summary.correct / summary.total >= BALANCE.completionThreshold;
}
