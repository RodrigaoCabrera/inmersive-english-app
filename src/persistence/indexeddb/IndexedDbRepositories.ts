import { DEFAULT_SETTINGS, type PlayerSettings } from '../../config/settings';
import {
  INITIAL_PROGRESS,
  type PlayerProgress,
} from '../../learning/progression';
import type { SrsState } from '../../learning/srs/SchedulingStrategy';
import type {
  ProgressRepository,
  Repositories,
  SettingsRepository,
  SrsRepository,
} from '../repositories';
import { progressSchema, settingsSchema, srsStateSchema } from '../schemas';
import {
  openGameDatabase,
  readStore,
  requestAsPromise,
  STORE_NAMES,
  writeStore,
} from './database';

/**
 * IndexedDB-backed repositories. Every record read from disk is validated
 * with Zod; invalid records are dropped with a console warning and replaced
 * by defaults, so corrupt storage can never crash the game.
 */

const PROGRESS_KEY = 'progress';
const SETTINGS_KEY = 'settings';

export class IndexedDbSrsRepository implements SrsRepository {
  constructor(private readonly db: IDBDatabase) {}

  async loadAll(): Promise<ReadonlyMap<string, SrsState>> {
    const store = readStore(this.db, STORE_NAMES.srs);
    const [keys, values] = await Promise.all([
      requestAsPromise(store.getAllKeys()),
      requestAsPromise(store.getAll()),
    ]);

    const states = new Map<string, SrsState>();
    keys.forEach((key, index) => {
      const parsed = srsStateSchema.safeParse(values[index]);
      if (parsed.success && typeof key === 'string') {
        states.set(key, parsed.data);
      } else {
        console.warn(`Dropping corrupt SRS record for key "${String(key)}"`);
      }
    });
    return states;
  }

  async save(itemId: string, state: SrsState): Promise<void> {
    await requestAsPromise(
      writeStore(this.db, STORE_NAMES.srs).put(state, itemId),
    );
  }
}

export class IndexedDbProgressRepository implements ProgressRepository {
  constructor(private readonly db: IDBDatabase) {}

  async load(): Promise<PlayerProgress> {
    const raw = await requestAsPromise(
      readStore(this.db, STORE_NAMES.progress).get(PROGRESS_KEY),
    );
    if (raw === undefined) {
      return INITIAL_PROGRESS;
    }
    const parsed = progressSchema.safeParse(raw);
    if (!parsed.success) {
      console.warn('Corrupt player progress in storage; resetting to initial');
      return INITIAL_PROGRESS;
    }
    return parsed.data;
  }

  async save(progress: PlayerProgress): Promise<void> {
    await requestAsPromise(
      writeStore(this.db, STORE_NAMES.progress).put(progress, PROGRESS_KEY),
    );
  }
}

export class IndexedDbSettingsRepository implements SettingsRepository {
  constructor(private readonly db: IDBDatabase) {}

  async load(): Promise<PlayerSettings> {
    const raw = await requestAsPromise(
      readStore(this.db, STORE_NAMES.settings).get(SETTINGS_KEY),
    );
    if (raw === undefined) {
      return DEFAULT_SETTINGS;
    }
    const parsed = settingsSchema.safeParse(raw);
    if (!parsed.success) {
      console.warn('Corrupt settings in storage; resetting to defaults');
      return DEFAULT_SETTINGS;
    }
    return parsed.data;
  }

  async save(settings: PlayerSettings): Promise<void> {
    await requestAsPromise(
      writeStore(this.db, STORE_NAMES.settings).put(settings, SETTINGS_KEY),
    );
  }
}

export async function createIndexedDbRepositories(
  factory?: IDBFactory,
): Promise<Repositories> {
  const db = await openGameDatabase(factory);
  return {
    srs: new IndexedDbSrsRepository(db),
    progress: new IndexedDbProgressRepository(db),
    settings: new IndexedDbSettingsRepository(db),
  };
}
