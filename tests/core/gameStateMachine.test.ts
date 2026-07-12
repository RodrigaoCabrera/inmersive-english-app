import { describe, expect, it, vi } from 'vitest';
import { EventBus } from '../../src/core/EventBus';
import type { GameEvents } from '../../src/core/events';
import {
  GameStateMachine,
  type GameState,
  type GameStateName,
} from '../../src/core/states/GameStateMachine';

function setup(initial: GameStateName = 'landing'): {
  machine: GameStateMachine;
  bus: EventBus<GameEvents>;
  log: string[];
} {
  const log: string[] = [];
  const state = (name: GameStateName): GameState => ({
    name,
    onEnter: () => log.push(`enter:${name}`),
    onExit: () => log.push(`exit:${name}`),
  });
  const bus = new EventBus<GameEvents>();
  const machine = new GameStateMachine(
    {
      landing: state('landing'),
      onboarding: state('onboarding'),
      zoneMap: state('zoneMap'),
      tutorial: state('tutorial'),
      exploring: state('exploring'),
      inActivity: state('inActivity'),
      paused: state('paused'),
      notebook: state('notebook'),
    },
    initial,
    bus,
  );
  return { machine, bus, log };
}

describe('GameStateMachine', () => {
  it('enters the initial state', () => {
    const { machine, log } = setup();
    expect(machine.current).toBe('landing');
    expect(log).toEqual(['enter:landing']);
  });

  it('runs exit and enter hooks in order on a valid transition', () => {
    const { machine, log } = setup();
    machine.transitionTo('zoneMap');
    expect(log).toEqual(['enter:landing', 'exit:landing', 'enter:zoneMap']);
    expect(machine.current).toBe('zoneMap');
  });

  it('supports the full gameplay cycle', () => {
    const { machine } = setup();
    machine.transitionTo('zoneMap');
    machine.transitionTo('exploring');
    machine.transitionTo('inActivity');
    machine.transitionTo('exploring');
    machine.transitionTo('paused');
    machine.transitionTo('landing');
    expect(machine.current).toBe('landing');
  });

  it('rejects invalid transitions without touching state', () => {
    const { machine, log } = setup();
    expect(() => machine.transitionTo('inActivity')).toThrow(
      'Invalid state transition: landing → inActivity',
    );
    expect(machine.current).toBe('landing');
    expect(log).toEqual(['enter:landing']);
  });

  it('exposes canTransitionTo for UI gating', () => {
    const { machine } = setup('landing');
    expect(machine.canTransitionTo('zoneMap')).toBe(true);
    expect(machine.canTransitionTo('paused')).toBe(false);
  });

  it('emits state:changed with from/to on every transition', () => {
    const { machine, bus } = setup();
    const listener = vi.fn();
    bus.on('state:changed', listener);

    machine.transitionTo('zoneMap');

    expect(listener).toHaveBeenCalledWith({ from: 'landing', to: 'zoneMap' });
  });
});
