import { afterEach, describe, expect, it } from 'vitest';
import type { FrameCallback, FrameScheduler } from '../../src/core/FrameScheduler';
import { GameEngine } from '../../src/core/GameEngine';

/** Test double: frames fire only when the test calls `fire()`. */
class ManualScheduler implements FrameScheduler {
  callback: FrameCallback | null = null;
  stopped = false;

  start(callback: FrameCallback): void {
    this.callback = callback;
    this.stopped = false;
  }

  stop(): void {
    this.stopped = true;
    this.callback = null;
  }

  fire(timestampMs: number): void {
    this.callback?.(timestampMs);
  }
}

function setup(): { engine: GameEngine; scheduler: ManualScheduler } {
  const scheduler = new ManualScheduler();
  const engine = GameEngine.initialize(scheduler);
  return { engine, scheduler };
}

afterEach(() => {
  GameEngine.reset();
});

describe('GameEngine singleton', () => {
  it('exposes a single instance and rejects double initialization', () => {
    const { engine } = setup();
    expect(GameEngine.getInstance()).toBe(engine);
    expect(() => GameEngine.initialize(new ManualScheduler())).toThrow(
      'already initialized',
    );
  });

  it('throws when accessed before initialization', () => {
    expect(() => GameEngine.getInstance()).toThrow('initialize');
  });
});

describe('game loop', () => {
  it('passes clamped delta time in seconds to updatables', () => {
    const { engine, scheduler } = setup();
    const deltas: number[] = [];
    engine.addUpdatable({ update: (d) => deltas.push(d) });

    engine.start();
    scheduler.fire(1000); // first frame: no previous timestamp
    scheduler.fire(1016); // 16 ms later
    scheduler.fire(6016); // 5 s later (tab switch): clamped

    expect(deltas[0]).toBe(0);
    expect(deltas[1]).toBeCloseTo(0.016, 5);
    expect(deltas[2]).toBe(0.1);
  });

  it('keeps rendering while paused but stops updating', () => {
    const { engine, scheduler } = setup();
    let updates = 0;
    let renders = 0;
    engine.addUpdatable({ update: () => updates++ });
    engine.addRenderable({ render: () => renders++ });

    engine.start();
    scheduler.fire(1000);
    engine.pause();
    scheduler.fire(1016);
    engine.resume();
    scheduler.fire(1032);

    expect(updates).toBe(2);
    expect(renders).toBe(3);
    expect(engine.isPaused()).toBe(false);
  });

  it('stops the scheduler and supports removal of participants', () => {
    const { engine, scheduler } = setup();
    let updates = 0;
    const updatable = { update: () => updates++ };
    engine.addUpdatable(updatable);

    engine.start();
    scheduler.fire(1000);
    engine.removeUpdatable(updatable);
    scheduler.fire(1016);
    engine.stop();

    expect(updates).toBe(1);
    expect(scheduler.stopped).toBe(true);
    expect(engine.isRunning()).toBe(false);
  });

  it('ignores redundant start calls', () => {
    const { engine, scheduler } = setup();
    engine.start();
    const firstCallback = scheduler.callback;
    engine.start();
    expect(scheduler.callback).toBe(firstCallback);
  });
});
