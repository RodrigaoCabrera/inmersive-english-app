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

/** In-memory repositories for tests and ephemeral sessions. */

export class MemorySrsRepository implements SrsRepository {
  private states = new Map<string, SrsState>();

  loadAll(): Promise<ReadonlyMap<string, SrsState>> {
    return Promise.resolve(new Map(this.states));
  }

  save(itemId: string, state: SrsState): Promise<void> {
    this.states = new Map(this.states).set(itemId, state);
    return Promise.resolve();
  }
}

export class MemoryProgressRepository implements ProgressRepository {
  private progress: PlayerProgress = INITIAL_PROGRESS;

  load(): Promise<PlayerProgress> {
    return Promise.resolve(this.progress);
  }

  save(progress: PlayerProgress): Promise<void> {
    this.progress = progress;
    return Promise.resolve();
  }
}

export class MemorySettingsRepository implements SettingsRepository {
  private settings: PlayerSettings = DEFAULT_SETTINGS;

  load(): Promise<PlayerSettings> {
    return Promise.resolve(this.settings);
  }

  save(settings: PlayerSettings): Promise<void> {
    this.settings = settings;
    return Promise.resolve();
  }
}

export function createMemoryRepositories(): Repositories {
  return {
    srs: new MemorySrsRepository(),
    progress: new MemoryProgressRepository(),
    settings: new MemorySettingsRepository(),
  };
}
