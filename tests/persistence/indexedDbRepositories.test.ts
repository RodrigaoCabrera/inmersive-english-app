import { IDBFactory } from 'fake-indexeddb';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_PROGRESS } from '../../src/learning/progression';
import { createIndexedDbRepositories } from '../../src/persistence/indexeddb/IndexedDbRepositories';
import {
  openGameDatabase,
  requestAsPromise,
  STORE_NAMES,
  writeStore,
} from '../../src/persistence/indexeddb/database';
import { describeRepositoryContract } from './repositoryContract';

// A fresh IDBFactory per call isolates each test in its own database.
describeRepositoryContract('indexeddb', () =>
  createIndexedDbRepositories(new IDBFactory()),
);

describe('indexeddb: corrupt data handling', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('drops corrupt SRS records with a warning and keeps valid ones', async () => {
    const factory = new IDBFactory();
    const db = await openGameDatabase(factory);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const valid = { repetition: 1, easeFactor: 2.5, intervalDays: 1, dueAtMs: 1 };
    await requestAsPromise(writeStore(db, STORE_NAMES.srs).put(valid, 'ok'));
    await requestAsPromise(
      writeStore(db, STORE_NAMES.srs).put({ garbage: true }, 'broken'),
    );

    const { srs } = await createIndexedDbRepositories(factory);
    const all = await srs.loadAll();

    expect(all.size).toBe(1);
    expect(all.get('ok')).toEqual(valid);
    expect(warn).toHaveBeenCalledWith(
      'Dropping corrupt SRS record for key "broken"',
    );
  });

  it('resets corrupt progress to initial with a warning', async () => {
    const factory = new IDBFactory();
    const db = await openGameDatabase(factory);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await requestAsPromise(
      writeStore(db, STORE_NAMES.progress).put({ xp: 'NaN' }, 'progress'),
    );

    const { progress } = await createIndexedDbRepositories(factory);
    expect(await progress.load()).toEqual(INITIAL_PROGRESS);
    expect(warn).toHaveBeenCalled();
  });

  it('survives a save/load round-trip across database connections', async () => {
    const factory = new IDBFactory();

    const first = await createIndexedDbRepositories(factory);
    await first.progress.save({
      xp: 50,
      completedLevels: ['A1'],
      streak: { current: 2, lastActiveDay: 20_000 },
    });

    // New connection over the same factory simulates a page reload.
    const second = await createIndexedDbRepositories(factory);
    expect((await second.progress.load()).xp).toBe(50);
  });
});
