import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ITEM_MODELS } from '../../src/content/itemAssets';
import { loadContent } from '../../src/content/loader';

// A wrong mapping teaches a wrong meaning: every entry must point at a
// real curriculum item and a model file that actually ships.
describe('ITEM_MODELS registry', () => {
  const curriculum = loadContent().curriculum;

  it('references only existing curriculum items', () => {
    for (const itemId of Object.keys(ITEM_MODELS)) {
      expect(curriculum.findItem(itemId), itemId).toBeDefined();
    }
  });

  it('points at model files that exist on disk', () => {
    for (const [itemId, model] of Object.entries(ITEM_MODELS)) {
      const filePath = join(process.cwd(), 'public', model.url);
      expect(existsSync(filePath), `${itemId} → ${model.url}`).toBe(true);
    }
  });

  it('uses smaller display sizes for kids than for adults', () => {
    expect(ITEM_MODELS['a1-boy']?.size ?? 1.7).toBeLessThan(
      ITEM_MODELS['a1-man']?.size ?? 1.7,
    );
  });

  it('covers a meaningful share of the A1 vocabulary', () => {
    expect(Object.keys(ITEM_MODELS).length).toBeGreaterThanOrEqual(20);
  });
});
