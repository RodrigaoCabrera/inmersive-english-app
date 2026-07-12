import { z } from 'zod';
import { DEFAULT_SETTINGS } from '../config/settings';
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

// Profile fields were added after launch; `.default()` lets records saved
// by older versions load without wiping the user's language/tutorial state.
export const settingsSchema = z.object({
  language: z.string().min(2),
  soundEnabled: z.boolean(),
  hasSeenTutorial: z.boolean(),
  playerName: z.string().default(DEFAULT_SETTINGS.playerName),
  avatarId: z.string().default(DEFAULT_SETTINGS.avatarId),
  startLevel: z.enum(CEFR_LEVELS).default(DEFAULT_SETTINGS.startLevel),
  goal: z
    .enum(['travel', 'work', 'exams', 'conversation'])
    .default(DEFAULT_SETTINGS.goal),
  paceDaysPerWeek: z
    .number()
    .int()
    .min(1)
    .max(7)
    .default(DEFAULT_SETTINGS.paceDaysPerWeek),
  paceMinutesPerSession: z
    .number()
    .int()
    .min(5)
    .max(120)
    .default(DEFAULT_SETTINGS.paceMinutesPerSession),
  hasCompletedOnboarding: z.boolean().default(false),
});
