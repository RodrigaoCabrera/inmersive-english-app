import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../src/config/settings';
import { settingsSchema } from '../../src/persistence/schemas';

describe('settings schema migration', () => {
  it('fills profile defaults on records saved before onboarding existed', () => {
    const legacy = { language: 'en', soundEnabled: false, hasSeenTutorial: true };
    const parsed = settingsSchema.parse(legacy);
    expect(parsed).toEqual({
      ...DEFAULT_SETTINGS,
      language: 'en',
      soundEnabled: false,
      hasSeenTutorial: true,
    });
  });

  it('keeps a full onboarding profile intact on round-trip', () => {
    const profile = {
      ...DEFAULT_SETTINGS,
      playerName: 'Rodrigo',
      avatarId: 'female-c',
      startLevel: 'A2',
      goal: 'work',
      paceDaysPerWeek: 5,
      paceMinutesPerSession: 30,
      hasCompletedOnboarding: true,
    };
    expect(settingsSchema.parse(profile)).toEqual(profile);
  });

  it('rejects corrupt records so the repository can reset to defaults', () => {
    expect(settingsSchema.safeParse({ language: 42 }).success).toBe(false);
    expect(
      settingsSchema.safeParse({
        ...DEFAULT_SETTINGS,
        paceDaysPerWeek: 9,
      }).success,
    ).toBe(false);
  });
});
