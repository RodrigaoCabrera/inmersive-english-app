import { z } from 'zod';
import { CEFR_LEVELS } from '../learning/items';

/**
 * Schemas for all learning content JSON. Content is external input:
 * everything is validated on load, and a broken file must fail loudly at
 * build/test time — never silently at runtime.
 */

export const contentItemSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['vocabulary', 'phrase', 'grammar']),
  english: z.string().min(1),
  translation: z.string().min(1),
  tags: z.array(z.string()).default([]),
});

export const contentUnitSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  items: z.array(contentItemSchema).min(1),
});

/** One JSON file per CEFR level; item level is derived from the file. */
export const levelContentSchema = z.object({
  level: z.enum(CEFR_LEVELS),
  title: z.string().min(1),
  units: z.array(contentUnitSchema).min(1),
});

export const scenarioContentSchema = z.object({
  id: z.string().min(1),
  itemId: z.string().min(1),
  npcName: z.string().min(1),
  tutorial: z
    .array(z.object({ english: z.string().min(1), explanation: z.string().min(1) }))
    .min(1),
  instruction: z.string().min(1),
  target: z.object({
    expectedPhrases: z.array(z.string().min(1)).min(1),
    requiredKeywords: z.array(z.string().min(1)),
    explanation: z.string().min(1),
  }),
  successReply: z.string().min(1),
});

export type LevelContent = z.infer<typeof levelContentSchema>;
export type ScenarioContent = z.infer<typeof scenarioContentSchema>;
