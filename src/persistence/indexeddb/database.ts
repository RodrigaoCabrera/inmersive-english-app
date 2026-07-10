const DB_NAME = 'immersive-english';

/**
 * Storage schema version, mapped to the IndexedDB version. Bumping it wipes
 * and recreates all stores on upgrade (clean reset; per-record migration can
 * be added when there is real user data worth migrating).
 */
const SCHEMA_VERSION = 1;

export const STORE_NAMES = {
  srs: 'srs',
  progress: 'progress',
  settings: 'settings',
} as const;

export type StoreName = (typeof STORE_NAMES)[keyof typeof STORE_NAMES];

/** Opens (and if needed creates/upgrades) the game database. */
export function openGameDatabase(
  factory: IDBFactory = indexedDB,
): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(DB_NAME, SCHEMA_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      for (const name of Array.from(db.objectStoreNames)) {
        db.deleteObjectStore(name);
      }
      for (const name of Object.values(STORE_NAMES)) {
        db.createObjectStore(name);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

/** Wraps an IDBRequest into a Promise. */
export function requestAsPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

export function readStore(db: IDBDatabase, store: StoreName): IDBObjectStore {
  return db.transaction(store, 'readonly').objectStore(store);
}

export function writeStore(db: IDBDatabase, store: StoreName): IDBObjectStore {
  return db.transaction(store, 'readwrite').objectStore(store);
}
