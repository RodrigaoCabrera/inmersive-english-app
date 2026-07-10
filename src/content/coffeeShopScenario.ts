import type { Scenario } from '../activities/situational/Scenario';

/**
 * First situational scenario (A1). Temporary as code until scenario JSON
 * content lands in Phase 8.
 */
export const COFFEE_SHOP_SCENARIO: Scenario = {
  id: 'coffee-shop',
  itemId: 'a1-phrase-order-coffee',
  npcName: 'Sam',
  tutorial: [
    {
      english: "I'd like a coffee, please.",
      explanation:
        '"I\'d like..." es la forma amable de pedir algo: "quisiera...". Siempre cerrá con "please".',
    },
    {
      english: 'Can I have a coffee, please?',
      explanation:
        'Otra forma muy común de pedir: "Can I have...?" = "¿me das...?".',
    },
  ],
  instruction:
    'Ahora pedile tu café a Sam en inglés, escribiendo (o hablando con el micrófono).',
  target: {
    expectedPhrases: [
      "I'd like a coffee, please",
      'Can I have a coffee, please',
      'I would like a coffee, please',
    ],
    requiredKeywords: ['coffee', 'please'],
    explanation: 'Use "I\'d like..." or "Can I have..." to order politely.',
  },
  successReply: 'Here you go! One coffee. Enjoy!',
};
