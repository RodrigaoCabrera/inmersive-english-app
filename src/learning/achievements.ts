import type { PlayerProgress } from './progression';
import type { UnitSummary } from './roadmap';
import type { SrsState } from './srs/SchedulingStrategy';

export type AchievementId = 'firstActivity' | 'unitMastered' | 'levelCompleted';

export interface Achievement {
  readonly id: AchievementId;
  readonly unlocked: boolean;
}

/**
 * Real milestones, not day counters: derived entirely from existing
 * progress/SRS/curriculum data, no new persistence needed.
 */
export function computeAchievements(
  progress: PlayerProgress,
  states: ReadonlyMap<string, SrsState>,
  unitSummaries: readonly UnitSummary[],
): readonly Achievement[] {
  return [
    { id: 'firstActivity', unlocked: states.size > 0 },
    {
      id: 'unitMastered',
      unlocked: unitSummaries.some((unit) => unit.status === 'mastered'),
    },
    { id: 'levelCompleted', unlocked: progress.completedLevels.length > 0 },
  ];
}
