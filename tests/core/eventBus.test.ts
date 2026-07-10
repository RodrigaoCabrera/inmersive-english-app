import { describe, expect, it, vi } from 'vitest';
import { EventBus } from '../../src/core/EventBus';

interface TestEvents extends Record<string, unknown> {
  greeting: { name: string };
  count: number;
}

describe('EventBus', () => {
  it('delivers payloads to subscribed listeners', () => {
    const bus = new EventBus<TestEvents>();
    const received: string[] = [];
    bus.on('greeting', (payload) => received.push(payload.name));

    bus.emit('greeting', { name: 'Ada' });
    bus.emit('greeting', { name: 'Alan' });

    expect(received).toEqual(['Ada', 'Alan']);
  });

  it('only notifies listeners of the emitted event', () => {
    const bus = new EventBus<TestEvents>();
    const greeting = vi.fn();
    const count = vi.fn();
    bus.on('greeting', greeting);
    bus.on('count', count);

    bus.emit('count', 3);

    expect(greeting).not.toHaveBeenCalled();
    expect(count).toHaveBeenCalledWith(3);
  });

  it('unsubscribes via the returned function and via off()', () => {
    const bus = new EventBus<TestEvents>();
    const first = vi.fn();
    const second = vi.fn();
    const unsubscribe = bus.on('count', first);
    bus.on('count', second);

    unsubscribe();
    bus.off('count', second);
    bus.emit('count', 1);

    expect(first).not.toHaveBeenCalled();
    expect(second).not.toHaveBeenCalled();
    expect(bus.listenerCount('count')).toBe(0);
  });

  it('is a no-op when emitting with no listeners', () => {
    const bus = new EventBus<TestEvents>();
    expect(() => bus.emit('count', 1)).not.toThrow();
  });

  it('isolates a throwing listener and logs the error', () => {
    const bus = new EventBus<TestEvents>();
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const healthy = vi.fn();
    bus.on('count', () => {
      throw new Error('boom');
    });
    bus.on('count', healthy);

    bus.emit('count', 7);

    expect(healthy).toHaveBeenCalledWith(7);
    expect(error).toHaveBeenCalledOnce();
    error.mockRestore();
  });

  it('does not leak listeners after unsubscribe', () => {
    const bus = new EventBus<TestEvents>();
    for (let i = 0; i < 100; i++) {
      const unsubscribe = bus.on('count', () => {});
      unsubscribe();
    }
    expect(bus.listenerCount('count')).toBe(0);
  });
});
