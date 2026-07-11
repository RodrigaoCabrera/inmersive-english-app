import { describe, expect, it, vi } from 'vitest';
import { EventBus } from '../../src/core/EventBus';
import type { GameEvents } from '../../src/core/events';
import {
  GameStateMachine,
  type GameState,
  type GameStateName,
} from '../../src/core/states/GameStateMachine';

function setup(initial: GameStateName = 'menu'): {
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
      menu: state('menu'),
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
    expect(machine.current).toBe('menu');
    expect(log).toEqual(['enter:menu']);
  });

  it('runs exit and enter hooks in order on a valid transition', () => {
    const { machine, log } = setup();
    machine.transitionTo('exploring');
    expect(log).toEqual(['enter:menu', 'exit:menu', 'enter:exploring']);
    expect(machine.current).toBe('exploring');
  });

  it('supports the full gameplay cycle', () => {
    const { machine } = setup();
    machine.transitionTo('exploring');
    machine.transitionTo('inActivity');
    machine.transitionTo('exploring');
    machine.transitionTo('paused');
    machine.transitionTo('menu');
    expect(machine.current).toBe('menu');
  });

  it('rejects invalid transitions without touching state', () => {
    const { machine, log } = setup();
    expect(() => machine.transitionTo('inActivity')).toThrow(
      'Invalid state transition: menu → inActivity',
    );
    expect(machine.current).toBe('menu');
    expect(log).toEqual(['enter:menu']);
  });

  it('exposes canTransitionTo for UI gating', () => {
    const { machine } = setup('menu');
    expect(machine.canTransitionTo('exploring')).toBe(true);
    expect(machine.canTransitionTo('paused')).toBe(false);
  });

  it('emits state:changed with from/to on every transition', () => {
    const { machine, bus } = setup();
    const listener = vi.fn();
    bus.on('state:changed', listener);

    machine.transitionTo('exploring');

    expect(listener).toHaveBeenCalledWith({ from: 'menu', to: 'exploring' });
  });
});
