import type { FrameScheduler } from './FrameScheduler';

export interface Updatable {
  /** Advance simulation by `deltaSeconds` (already clamped). */
  update(deltaSeconds: number): void;
}

export interface Renderable {
  render(): void;
}

/** Cap the delta after tab switches so physics never explodes. */
const MAX_DELTA_SECONDS = 0.1;

/**
 * Singleton pattern: the one game loop. Update (simulation) and render are
 * decoupled: pausing stops updates while rendering continues, so menus and
 * overlays stay alive. The frame source is injected (see FrameScheduler),
 * keeping the loop fully testable.
 */
export class GameEngine {
  private static instance: GameEngine | null = null;

  static initialize(scheduler: FrameScheduler): GameEngine {
    if (GameEngine.instance !== null) {
      throw new Error('GameEngine is already initialized');
    }
    GameEngine.instance = new GameEngine(scheduler);
    return GameEngine.instance;
  }

  static getInstance(): GameEngine {
    if (GameEngine.instance === null) {
      throw new Error('GameEngine.initialize() must be called first');
    }
    return GameEngine.instance;
  }

  /** Test-only: tears down the singleton between test cases. */
  static reset(): void {
    GameEngine.instance?.stop();
    GameEngine.instance = null;
  }

  private readonly updatables = new Set<Updatable>();
  private readonly renderables = new Set<Renderable>();
  private running = false;
  private paused = false;
  private lastTimestampMs: number | null = null;

  private constructor(private readonly scheduler: FrameScheduler) {}

  addUpdatable(updatable: Updatable): void {
    this.updatables.add(updatable);
  }

  removeUpdatable(updatable: Updatable): void {
    this.updatables.delete(updatable);
  }

  addRenderable(renderable: Renderable): void {
    this.renderables.add(renderable);
  }

  removeRenderable(renderable: Renderable): void {
    this.renderables.delete(renderable);
  }

  start(): void {
    if (this.running) {
      return;
    }
    this.running = true;
    this.lastTimestampMs = null;
    this.scheduler.start(this.handleFrame);
  }

  stop(): void {
    if (!this.running) {
      return;
    }
    this.running = false;
    this.scheduler.stop();
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  isPaused(): boolean {
    return this.paused;
  }

  isRunning(): boolean {
    return this.running;
  }

  private readonly handleFrame = (timestampMs: number): void => {
    const deltaSeconds =
      this.lastTimestampMs === null
        ? 0
        : Math.min((timestampMs - this.lastTimestampMs) / 1000, MAX_DELTA_SECONDS);
    this.lastTimestampMs = timestampMs;

    if (!this.paused) {
      for (const updatable of this.updatables) {
        updatable.update(deltaSeconds);
      }
    }
    for (const renderable of this.renderables) {
      renderable.render();
    }
  };
}
