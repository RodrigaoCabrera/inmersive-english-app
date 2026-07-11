import { CEFR_LEVELS, type CefrLevel } from './items';

export interface PlayerProgress {
  readonly xp: number;
  readonly completedLevels: readonly CefrLevel[];
}

export const INITIAL_PROGRESS: PlayerProgress = {
  xp: 0,
  completedLevels: [],
};

export function addXp(progress: PlayerProgress, amount: number): PlayerProgress {
  return { ...progress, xp: progress.xp + Math.max(0, amount) };
}

export function completeLevel(
  progress: PlayerProgress,
  level: CefrLevel,
): PlayerProgress {
  if (progress.completedLevels.includes(level)) {
    return progress;
  }
  return { ...progress, completedLevels: [...progress.completedLevels, level] };
}

/** A level is complete when every one of its items has been studied at
 * least once (has SRS state). */
export function isLevelComplete(
  items: readonly { readonly id: string }[],
  states: ReadonlyMap<string, unknown>,
): boolean {
  return items.length > 0 && items.every((item) => states.has(item.id));
}

/**
 * The zone the game suggests next: the first CEFR level the player has not
 * completed yet. No zone is ever locked — this is a recommendation only.
 */
export function recommendedLevel(
  completedLevels: readonly CefrLevel[],
): CefrLevel {
  const pending = CEFR_LEVELS.find(
    (level) => !completedLevels.includes(level),
  );
  return pending ?? CEFR_LEVELS[CEFR_LEVELS.length - 1] ?? 'A1';
}
