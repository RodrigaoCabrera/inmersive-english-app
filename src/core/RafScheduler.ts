import type { FrameCallback, FrameScheduler } from './FrameScheduler';

/** Browser frame source backed by requestAnimationFrame. */
export class RafScheduler implements FrameScheduler {
  private handle: number | null = null;

  start(callback: FrameCallback): void {
    const loop = (timestampMs: number): void => {
      callback(timestampMs);
      this.handle = requestAnimationFrame(loop);
    };
    this.handle = requestAnimationFrame(loop);
  }

  stop(): void {
    if (this.handle !== null) {
      cancelAnimationFrame(this.handle);
      this.handle = null;
    }
  }
}
