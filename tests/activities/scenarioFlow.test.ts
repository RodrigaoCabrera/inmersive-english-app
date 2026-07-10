import { describe, expect, it } from 'vitest';
import type { Scenario } from '../../src/activities/situational/Scenario';
import { ScenarioFlow } from '../../src/activities/situational/ScenarioFlow';

const scenario: Scenario = {
  id: 'coffee-shop',
  itemId: 'a1-phrase-order-coffee',
  npcName: 'Sam',
  tutorial: [
    { english: "I'd like a coffee, please.", explanation: 'Forma amable de pedir.' },
    { english: 'Can I have a coffee, please?', explanation: 'Otra forma común.' },
  ],
  instruction: 'Pedí tu café en inglés.',
  target: {
    expectedPhrases: ["I'd like a coffee, please", 'Can I have a coffee, please'],
    requiredKeywords: ['coffee', 'please'],
    explanation: 'Use "I\'d like..." to order politely.',
  },
  successReply: 'Here you go! One coffee.',
};

describe('ScenarioFlow tutorial', () => {
  it('walks through every tutorial line before production', () => {
    const flow = new ScenarioFlow(scenario);

    expect(flow.phase).toBe('tutorial');
    expect(flow.currentTutorialLine?.english).toBe("I'd like a coffee, please.");

    flow.advanceTutorial();
    expect(flow.currentTutorialLine?.english).toBe(
      'Can I have a coffee, please?',
    );

    flow.advanceTutorial();
    expect(flow.phase).toBe('production');
    expect(flow.currentTutorialLine).toBeNull();
  });

  it('rejects production attempts while still in the tutorial', () => {
    const flow = new ScenarioFlow(scenario);
    expect(() => flow.submitAttempt('a coffee')).toThrow('during tutorial');
  });
});

describe('ScenarioFlow production', () => {
  function inProduction(): ScenarioFlow {
    const flow = new ScenarioFlow(scenario);
    flow.advanceTutorial();
    flow.advanceTutorial();
    return flow;
  }

  it('stays in production with "Did you mean" feedback on failure', () => {
    const flow = inProduction();

    const result = flow.submitAttempt('give me coffee');

    expect(result.isCorrect).toBe(false);
    expect(flow.phase).toBe('production');
    expect(flow.lastFeedback).toContain('Did you mean');
    expect(flow.lastFeedback).toContain("I'd like a coffee, please");
  });

  it('succeeds with full grade on a correct first attempt', () => {
    const flow = inProduction();

    const result = flow.submitAttempt("I'd like a coffee, please");

    expect(result.isCorrect).toBe(true);
    expect(result.grade).toBe(5);
    expect(flow.phase).toBe('success');
    expect(flow.lastFeedback).toBeNull();
  });

  it('caps the grade at 3 when the player needed retries', () => {
    const flow = inProduction();

    flow.submitAttempt('coffee now');
    const result = flow.submitAttempt('Can I have a coffee, please?');

    expect(result.isCorrect).toBe(true);
    expect(result.grade).toBe(3);
    expect(flow.attempts).toBe(2);
  });

  it('rejects further attempts after success', () => {
    const flow = inProduction();
    flow.submitAttempt("I'd like a coffee, please");
    expect(() => flow.submitAttempt('again')).toThrow('during success');
  });
});
