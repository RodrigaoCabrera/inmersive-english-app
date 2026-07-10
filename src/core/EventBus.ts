export type Listener<TPayload> = (payload: TPayload) => void;

type StoredListener = (payload: unknown) => void;

/**
 * Observer pattern: a typed publish/subscribe bus. The event map (see
 * GameEvents) binds each event name to its payload type at compile time.
 * A throwing listener is logged and isolated; it never breaks the others.
 */
export class EventBus<TEvents extends Record<string, unknown>> {
  private readonly listeners = new Map<keyof TEvents, Set<StoredListener>>();

  /** Subscribes and returns the matching unsubscribe function. */
  on<K extends keyof TEvents>(
    event: K,
    listener: Listener<TEvents[K]>,
  ): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as StoredListener);
    return () => this.off(event, listener);
  }

  off<K extends keyof TEvents>(event: K, listener: Listener<TEvents[K]>): void {
    const set = this.listeners.get(event);
    set?.delete(listener as StoredListener);
    if (set?.size === 0) {
      this.listeners.delete(event);
    }
  }

  emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void {
    const set = this.listeners.get(event);
    if (!set) {
      return;
    }
    for (const listener of [...set]) {
      try {
        listener(payload);
      } catch (error) {
        console.error(`Listener for "${String(event)}" threw`, error);
      }
    }
  }

  /** Number of active listeners for an event (leak checks in tests). */
  listenerCount(event: keyof TEvents): number {
    return this.listeners.get(event)?.size ?? 0;
  }
}
