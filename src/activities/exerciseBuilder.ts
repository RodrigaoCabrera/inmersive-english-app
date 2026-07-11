import type { LearningItem } from '../learning/items';
import type { ChoiceExercise } from './exercises';

const OPTION_COUNT = 3;

/**
 * Builds choice exercises for the given target items, drawing wrong
 * options (distractors) from the item pool. Randomness is injected so
 * tests are deterministic.
 */
export interface OptionAsset {
  readonly url: string;
  readonly size?: number;
}

export function buildChoiceExercises(
  targets: readonly LearningItem[],
  pool: readonly LearningItem[],
  rng: () => number = Math.random,
  assetFor: (itemId: string) => OptionAsset | undefined = () => undefined,
): ChoiceExercise[] {
  if (pool.length < OPTION_COUNT) {
    throw new Error(
      `Need at least ${OPTION_COUNT} items in the pool to build distractors`,
    );
  }

  return targets.map((item) => {
    const distractors = shuffle(
      pool.filter((candidate) => candidate.id !== item.id),
      rng,
    ).slice(0, OPTION_COUNT - 1);

    const options = shuffle([item, ...distractors], rng).map((option) => {
      const asset = assetFor(option.id);
      return {
        id: option.id,
        label: option.translation,
        ...(asset ? { assetUrl: asset.url } : {}),
        ...(asset?.size !== undefined ? { assetSize: asset.size } : {}),
      };
    });

    return {
      kind: 'choice' as const,
      itemId: item.id,
      prompt: item.english,
      options,
      correctOptionId: item.id,
      explanation: `"${item.english}" = "${item.translation}"`,
    };
  });
}

/** Fisher–Yates on a copy; never mutates the input. */
function shuffle<T>(source: readonly T[], rng: () => number): T[] {
  const result = [...source];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const a = result[i];
    const b = result[j];
    if (a !== undefined && b !== undefined) {
      result[i] = b;
      result[j] = a;
    }
  }
  return result;
}
