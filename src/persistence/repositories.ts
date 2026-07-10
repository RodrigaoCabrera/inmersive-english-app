import type { PlayerSettings } from '../config/settings';
import type { PlayerProgress } from '../learning/progression';
import type { SrsState } from '../learning/srs/SchedulingStrategy';

/**
 * Repository pattern: the learning domain persists through these interfaces
 * only. Implementations: in-memory (tests) and IndexedDB (browser); a remote
 * backend can be plugged in later without touching domain code.
 *
 * Loads never fail on bad stored data: they fall back to defaults (and warn),
 * so a corrupt save can never brick the game.
 */

export interface SrsRepository {
  /** All known per-item SRS states, keyed by item id. */
  loadAll(): Promise<ReadonlyMap<string, SrsState>>;
  save(itemId: string, state: SrsState): Promise<void>;
}

export interface ProgressRepository {
  /** Player progress, or initial progress when nothing is stored. */
  load(): Promise<PlayerProgress>;
  save(progress: PlayerProgress): Promise<void>;
}

export interface SettingsRepository {
  /** Player settings, or defaults when nothing is stored. */
  load(): Promise<PlayerSettings>;
  save(settings: PlayerSettings): Promise<void>;
}

export interface Repositories {
  readonly srs: SrsRepository;
  readonly progress: ProgressRepository;
  readonly settings: SettingsRepository;
}
