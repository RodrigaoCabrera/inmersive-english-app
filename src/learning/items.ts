export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export type CefrLevel = (typeof CEFR_LEVELS)[number];

export type LearningItemType = 'vocabulary' | 'phrase' | 'grammar';

/**
 * Atomic unit of learnable content. Immutable.
 * `english` is always the target-language content; `translation` is shown
 * in the user's language as support.
 */
export interface LearningItem {
  readonly id: string;
  readonly type: LearningItemType;
  readonly english: string;
  readonly translation: string;
  readonly level: CefrLevel;
  readonly tags: readonly string[];
}

/** Returns the CEFR level that follows `level`, or null for C2. */
export function nextLevel(level: CefrLevel): CefrLevel | null {
  const index = CEFR_LEVELS.indexOf(level);
  return CEFR_LEVELS[index + 1] ?? null;
}
