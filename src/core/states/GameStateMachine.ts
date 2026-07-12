import type { EventBus } from '../EventBus';
import type { GameEvents } from '../events';

export type GameStateName =
  | 'landing'
  | 'onboarding'
  | 'zoneMap'
  | 'tutorial'
  | 'exploring'
  | 'inActivity'
  | 'paused'
  | 'notebook';

/**
 * State pattern: each top-level game mode implements enter/exit behavior
 * (show HUD, lock input, pause the engine...).
 */
export interface GameState {
  readonly name: GameStateName;
  onEnter?(): void;
  onExit?(): void;
}

/** Which state changes are legal. Anything else is a programming error. */
const VALID_TRANSITIONS: Record<GameStateName, readonly GameStateName[]> = {
  landing: ['onboarding', 'zoneMap'],
  onboarding: ['zoneMap', 'landing'],
  zoneMap: ['exploring', 'tutorial'],
  tutorial: ['exploring'],
  exploring: ['inActivity', 'paused', 'landing', 'zoneMap', 'notebook'],
  inActivity: ['exploring'],
  paused: ['exploring', 'landing', 'zoneMap'],
  notebook: ['exploring'],
};

export class GameStateMachine {
  private currentState: GameState;

  constructor(
    private readonly states: Readonly<Record<GameStateName, GameState>>,
    initial: GameStateName,
    private readonly bus: EventBus<GameEvents>,
  ) {
    this.currentState = states[initial];
    this.currentState.onEnter?.();
  }

  get current(): GameStateName {
    return this.currentState.name;
  }

  canTransitionTo(target: GameStateName): boolean {
    return VALID_TRANSITIONS[this.currentState.name].includes(target);
  }

  transitionTo(target: GameStateName): void {
    const from = this.currentState.name;
    if (!this.canTransitionTo(target)) {
      throw new Error(`Invalid state transition: ${from} → ${target}`);
    }
    this.currentState.onExit?.();
    this.currentState = this.states[target];
    this.currentState.onEnter?.();
    this.bus.emit('state:changed', { from, to: target });
  }
}
