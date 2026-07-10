import { describe, expect, it } from 'vitest';
import { ChoiceEvaluation } from '../../src/activities/evaluation/ChoiceEvaluation';

const evaluation = new ChoiceEvaluation();
const target = { correctOptionId: 'car', explanation: '"Car" means a road vehicle.' };

describe('ChoiceEvaluation', () => {
  it('grades a correct pick as 5 with no feedback', () => {
    expect(evaluation.evaluate({ optionId: 'car' }, target)).toEqual({
      isCorrect: true,
      grade: 5,
      feedback: null,
    });
  });

  it('grades a wrong pick as 2 with the explanation as feedback', () => {
    expect(evaluation.evaluate({ optionId: 'bus' }, target)).toEqual({
      isCorrect: false,
      grade: 2,
      feedback: '"Car" means a road vehicle.',
    });
  });
});
