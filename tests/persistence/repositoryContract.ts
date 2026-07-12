import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../src/config/settings';
import { INITIAL_PROGRESS } from '../../src/learning/progression';
import type { SrsState } from '../../src/learning/srs/SchedulingStrategy';
import type { Repositories } from '../../src/persistence/repositories';

const NOW = 1_700_000_000_000;

function state(dueAtMs: number): SrsState {
  return { repetition: 1, easeFactor: 2.5, intervalDays: 1, dueAtMs };
}

/**
 * Contract test: every Repositories implementation must pass this exact
 * suite. `makeRepositories` must return a fresh, empty implementation.
 */
export function describeRepositoryContract(
  name: string,
  makeRepositories: () => Promise<Repositories>,
): void {
  describe(`${name}: SrsRepository`, () => {
    it('starts empty', async () => {
      const { srs } = await makeRepositories();
      expect((await srs.loadAll()).size).toBe(0);
    });

    it('persists states per item and returns them all', async () => {
      const { srs } = await makeRepositories();
      await srs.save('hello', state(NOW));
      await srs.save('coffee', state(NOW + 1));

      const all = await srs.loadAll();
      expect(all.size).toBe(2);
      expect(all.get('hello')).toEqual(state(NOW));
      expect(all.get('coffee')).toEqual(state(NOW + 1));
    });

    it('overwrites the state of an existing item', async () => {
      const { srs } = await makeRepositories();
      await srs.save('hello', state(NOW));
      await srs.save('hello', state(NOW + 99));

      const all = await srs.loadAll();
      expect(all.size).toBe(1);
      expect(all.get('hello')?.dueAtMs).toBe(NOW + 99);
    });

    it('returns a snapshot not affected by later saves', async () => {
      const { srs } = await makeRepositories();
      const before = await srs.loadAll();
      await srs.save('hello', state(NOW));
      expect(before.size).toBe(0);
    });
  });

  describe(`${name}: ProgressRepository`, () => {
    it('returns initial progress when nothing is stored', async () => {
      const { progress } = await makeRepositories();
      expect(await progress.load()).toEqual(INITIAL_PROGRESS);
    });

    it('round-trips saved progress', async () => {
      const { progress } = await makeRepositories();
      const saved = {
        xp: 120,
        completedLevels: ['A1'] as const,
      };
      await progress.save(saved);
      expect(await progress.load()).toEqual(saved);
    });
  });

  describe(`${name}: SettingsRepository`, () => {
    it('returns defaults when nothing is stored', async () => {
      const { settings } = await makeRepositories();
      expect(await settings.load()).toEqual(DEFAULT_SETTINGS);
    });

    it('round-trips saved settings', async () => {
      const { settings } = await makeRepositories();
      const saved = {
        ...DEFAULT_SETTINGS,
        language: 'en',
        soundEnabled: false,
        hasSeenTutorial: true,
      };
      await settings.save(saved);
      expect(await settings.load()).toEqual(saved);
    });
  });
}
