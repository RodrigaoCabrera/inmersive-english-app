import { describe, expect, it } from 'vitest';
import { loadContent } from '../../src/content/loader';
import {
  levelContentSchema,
  scenarioContentSchema,
} from '../../src/content/schema';

describe('content loading', () => {
  const content = loadContent();

  it('parses every content file into a curriculum', () => {
    expect(content.levelGroups.has('A1')).toBe(true);
    expect(content.levelGroups.has('A2')).toBe(true);
    expect(content.curriculum.itemCount()).toBeGreaterThan(0);
  });

  it('ships at least 100 A1 items across thematic units', () => {
    const a1 = content.levelGroups.get('A1')!;
    expect(a1.itemCount()).toBeGreaterThanOrEqual(100);
    expect(a1.getChildren().length).toBeGreaterThanOrEqual(8);
  });

  it('assigns the file level to every item', () => {
    for (const item of content.itemsByLevel.get('A2')!) {
      expect(item.level).toBe('A2');
    }
  });

  it('has globally unique item ids', () => {
    const ids = content.curriculum.collectItems().map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('provides the coffee-shop scenario pointing at an existing item', () => {
    const scenario = content.scenarios.get('coffee-shop');
    expect(scenario).toBeDefined();
    expect(content.curriculum.findItem(scenario!.itemId)).toBeDefined();
  });

  it('keeps enough items per level to build 3-option exercises', () => {
    for (const [level, items] of content.itemsByLevel) {
      expect(items.length, `level ${level}`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('content schemas reject invalid input with clear errors', () => {
  it('rejects a level file with a bad CEFR level', () => {
    const result = levelContentSchema.safeParse({
      level: 'Z9',
      title: 'Bad',
      units: [],
    });
    expect(result.success).toBe(false);
  });

  it('rejects units without items', () => {
    const result = levelContentSchema.safeParse({
      level: 'A1',
      title: 'Bad',
      units: [{ id: 'u', title: 'U', items: [] }],
    });
    expect(result.success).toBe(false);
  });

  it('rejects items missing required fields', () => {
    const result = levelContentSchema.safeParse({
      level: 'A1',
      title: 'Bad',
      units: [
        { id: 'u', title: 'U', items: [{ id: 'x', type: 'vocabulary' }] },
      ],
    });
    expect(result.success).toBe(false);
  });

  it('rejects scenarios without expected phrases', () => {
    const result = scenarioContentSchema.safeParse({
      id: 's',
      itemId: 'i',
      npcName: 'N',
      tutorial: [{ english: 'e', explanation: 'x' }],
      instruction: 'i',
      target: { expectedPhrases: [], requiredKeywords: [], explanation: 'e' },
      successReply: 'ok',
    });
    expect(result.success).toBe(false);
  });
});
