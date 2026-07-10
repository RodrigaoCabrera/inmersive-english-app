import { describe, expect, it } from 'vitest';
import { PhraseMatchEvaluation } from '../../src/activities/evaluation/PhraseMatchEvaluation';
import {
  editDistance,
  normalizePhrase,
} from '../../src/activities/evaluation/textSimilarity';

const evaluation = new PhraseMatchEvaluation();

// Coffee Shop scenario target, as it will look in real content.
const target = {
  expectedPhrases: ["I'd like a coffee, please", 'Can I have a coffee, please?'],
  requiredKeywords: ['coffee'],
  explanation: 'Use "I\'d like..." to order politely.',
};

describe('normalizePhrase', () => {
  it('strips casing, punctuation and extra whitespace', () => {
    expect(normalizePhrase("  I'd LIKE a coffee,  please! ")).toBe(
      'id like a coffee please',
    );
  });
});

describe('editDistance', () => {
  it('computes classic Levenshtein cases', () => {
    expect(editDistance('kitten', 'sitting')).toBe(3);
    expect(editDistance('same', 'same')).toBe(0);
    expect(editDistance('', 'abc')).toBe(3);
  });
});

describe('PhraseMatchEvaluation', () => {
  it('accepts an exact phrase (modulo punctuation/casing) as perfect', () => {
    const result = evaluation.evaluate({ text: 'id like a coffee please' }, target);
    expect(result).toEqual({ isCorrect: true, grade: 5, feedback: null });
  });

  it('accepts any of the expected phrasings', () => {
    const result = evaluation.evaluate(
      { text: 'Can I have a coffee, please?' },
      target,
    );
    expect(result.isCorrect).toBe(true);
  });

  // Typical L1-Spanish slips: minor typos should pass with grade 4.
  it('tolerates small typos when required keywords are present', () => {
    const result = evaluation.evaluate({ text: 'I like a coffe, please' }, target);
    expect(result.isCorrect).toBe(true);
    expect(result.grade).toBe(4);
  });

  it('rejects close phrases missing a required keyword', () => {
    const result = evaluation.evaluate({ text: "I'd like a coffin, please" }, target);
    expect(result.isCorrect).toBe(false);
  });

  it('fails a wrong phrase with "Did you mean" feedback and explanation', () => {
    const result = evaluation.evaluate({ text: 'give me coffee' }, target);
    expect(result.isCorrect).toBe(false);
    expect(result.grade).toBe(2);
    expect(result.feedback).toBe(
      'Did you mean "I\'d like a coffee, please"? Use "I\'d like..." to order politely.',
    );
  });

  it('picks the closest expected phrase for feedback', () => {
    const result = evaluation.evaluate({ text: 'can you have a covfefe' }, target);
    expect(result.isCorrect).toBe(false);
    expect(result.feedback).toContain('Can I have a coffee, please?');
  });

  it('throws if the target has no expected phrases', () => {
    expect(() =>
      evaluation.evaluate(
        { text: 'anything' },
        { expectedPhrases: [], requiredKeywords: [], explanation: '' },
      ),
    ).toThrow('at least one expected phrase');
  });
});
