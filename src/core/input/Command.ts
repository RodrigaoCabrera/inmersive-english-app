/** Semantic player intents, independent of physical keys. */
export type PlayerAction =
  | 'moveForward'
  | 'moveBackward'
  | 'moveLeft'
  | 'moveRight'
  | 'interact'
  | 'pause'
  | 'openMap'
  | 'openNotebook';

/**
 * Command pattern: discrete actions (interact, pause) are executed as
 * command objects, so they can be rebound, queued or replayed in tests.
 * Continuous actions (movement) are polled via InputManager.isActive().
 */
export interface Command {
  execute(): void;
}
