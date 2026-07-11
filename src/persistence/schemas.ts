import { z } from 'zod';
import { CEFR_LEVELS } from '../learning/items';

/**
 * Zod schemas validating everything read back from storage. Stored data is
 * external input: a corrupt or outdated record must never crash the game.
 */

export const srsStateSchema = z.object({
  repetition: z.number().int().min(0),
  easeFactor: z.number().min(1.3),
  intervalDays: z.number().min(0),
  dueAtMs: z.number(),
});

// Older records carry a `streak` field; zod strips unknown keys on parse,
// so they load fine without a migration.
export const progressSchema = z.object({
  xp: z.number().min(0),
  completedLevels: z.array(z.enum(CEFR_LEVELS)),
});

export const settingsSchema = z.object({
  language: z.string().min(2),
  soundEnabled: z.boolean(),
  hasSeenTutorial: z.boolean(),
});
