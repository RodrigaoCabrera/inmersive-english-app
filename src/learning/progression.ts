import { CEFR_LEVELS, type CefrLevel } from './items';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Daily streak. `lastActiveDay` is an epoch-day number (UTC), null if never played. */
export interface StreakState {
  readonly current: number;
  readonly lastActiveDay: number | null;
}

export interface PlayerProgress {
  readonly xp: number;
  readonly completedLevels: readonly CefrLevel[];
  readonly streak: StreakState;
}

export const INITIAL_PROGRESS: PlayerProgress = {
  xp: 0,
  completedLevels: [],
  streak: { current: 0, lastActiveDay: null },
};

/** Calendar day (UTC) for an epoch-ms timestamp. */
export function epochDay(timestampMs: number): number {
  return Math.floor(timestampMs / DAY_MS);
}

/**
 * Registers activity for streak purposes: consecutive days extend the
 * streak, a same-day repeat keeps it, a gap resets it to 1.
 */
export function recordActivity(streak: StreakState, nowMs: number): StreakState {
  const today = epochDay(nowMs);
  if (streak.lastActiveDay === today) {
    return streak;
  }
  const isConsecutive = streak.lastActiveDay === today - 1;
  return {
    current: isConsecutive ? streak.current + 1 : 1,
    lastActiveDay: today,
  };
}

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

/** A1 is always open; any other level requires the previous one completed. */
export function isLevelUnlocked(
  level: CefrLevel,
  completedLevels: readonly CefrLevel[],
): boolean {
  const index = CEFR_LEVELS.indexOf(level);
  if (index === 0) {
    return true;
  }
  const previous = CEFR_LEVELS[index - 1];
  return previous !== undefined && completedLevels.includes(previous);
}
