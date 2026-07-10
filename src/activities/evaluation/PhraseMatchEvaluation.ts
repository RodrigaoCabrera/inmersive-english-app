import type {
  EvaluationResult,
  EvaluationStrategy,
} from './EvaluationStrategy';
import { editDistance, normalizePhrase } from './textSimilarity';

export interface PhraseAnswer {
  /** What the player wrote or the speech recognizer transcribed. */
  readonly text: string;
}

export interface PhraseTarget {
  /** Acceptable ways to say it, in natural casing (shown in feedback). */
  readonly expectedPhrases: readonly string[];
  /** Words that must appear regardless of tolerance (e.g. "coffee"). */
  readonly requiredKeywords: readonly string[];
  /** Conceptual explanation shown by the instructor NPC on failure. */
  readonly explanation: string;
}

/** Fraction of the expected phrase length allowed as edit distance. */
const TOLERANCE_RATIO = 0.2;

/**
 * Tolerant phrase matching for situational activities (e.g. ordering a
 * coffee): exact match after normalization is perfect; small typos are
 * accepted if every required keyword is present; anything else fails and
 * produces "Did you mean…?" feedback with the closest expected phrase.
 */
export class PhraseMatchEvaluation
  implements EvaluationStrategy<PhraseAnswer, PhraseTarget>
{
  evaluate(answer: PhraseAnswer, target: PhraseTarget): EvaluationResult {
    const normalized = normalizePhrase(answer.text);

    let closest: { phrase: string; distance: number } | null = null;
    for (const phrase of target.expectedPhrases) {
      const distance = editDistance(normalized, normalizePhrase(phrase));
      if (closest === null || distance < closest.distance) {
        closest = { phrase, distance };
      }
    }

    if (closest === null) {
      throw new Error('PhraseTarget must define at least one expected phrase');
    }

    if (closest.distance === 0) {
      return { isCorrect: true, grade: 5, feedback: null };
    }

    const tolerance = Math.ceil(
      normalizePhrase(closest.phrase).length * TOLERANCE_RATIO,
    );
    const answerTokens = normalized.split(' ');
    const hasAllKeywords = target.requiredKeywords.every((keyword) =>
      containsKeyword(answerTokens, normalizePhrase(keyword)),
    );

    if (closest.distance <= tolerance && hasAllKeywords) {
      return { isCorrect: true, grade: 4, feedback: null };
    }

    return {
      isCorrect: false,
      grade: 2,
      feedback: `Did you mean "${closest.phrase}"? ${target.explanation}`,
    };
  }
}

/**
 * A keyword counts as present even with one typo (for words longer than
 * 3 chars), so "coffe" matches "coffee" but "coffin" does not.
 */
function containsKeyword(answerTokens: readonly string[], keyword: string): boolean {
  const maxTypos = keyword.length > 3 ? 1 : 0;
  return answerTokens.some((token) => editDistance(token, keyword) <= maxTypos);
}
