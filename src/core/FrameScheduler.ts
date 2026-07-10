export type FrameCallback = (timestampMs: number) => void;

/**
 * Abstraction over the frame source (requestAnimationFrame in the browser,
 * a manual driver in tests) so the game loop is testable without a DOM.
 */
export interface FrameScheduler {
  start(callback: FrameCallback): void;
  stop(): void;
}
