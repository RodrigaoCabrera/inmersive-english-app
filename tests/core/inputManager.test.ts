import { afterEach, describe, expect, it, vi } from 'vitest';
import { InputManager } from '../../src/core/input/InputManager';

afterEach(() => {
  InputManager.reset();
});

describe('InputManager singleton', () => {
  it('always returns the same instance', () => {
    expect(InputManager.getInstance()).toBe(InputManager.getInstance());
  });
});

describe('continuous actions (movement)', () => {
  it('activates an action while its default key is held', () => {
    const input = InputManager.getInstance();

    input.handleKeyDown('KeyW');
    expect(input.isActive('moveForward')).toBe(true);

    input.handleKeyUp('KeyW');
    expect(input.isActive('moveForward')).toBe(false);
  });

  it('supports alternative default bindings (arrows)', () => {
    const input = InputManager.getInstance();
    input.handleKeyDown('ArrowLeft');
    expect(input.isActive('moveLeft')).toBe(true);
  });

  it('tracks several simultaneous actions', () => {
    const input = InputManager.getInstance();
    input.handleKeyDown('KeyW');
    input.handleKeyDown('KeyD');
    expect(input.isActive('moveForward')).toBe(true);
    expect(input.isActive('moveRight')).toBe(true);
  });

  it('ignores unbound keys', () => {
    const input = InputManager.getInstance();
    expect(() => input.handleKeyDown('KeyZ')).not.toThrow();
    expect(input.isActive('interact')).toBe(false);
  });
});

describe('discrete commands', () => {
  it('executes the bound command once per physical press', () => {
    const input = InputManager.getInstance();
    const execute = vi.fn();
    input.setCommand('interact', { execute });

    input.handleKeyDown('KeyE');
    input.handleKeyDown('KeyE', true); // OS auto-repeat: must not re-execute

    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('supports rebinding keys to actions', () => {
    const input = InputManager.getInstance();
    const execute = vi.fn();
    input.setCommand('interact', { execute });

    input.rebind('KeyF', 'interact');
    input.handleKeyDown('KeyF');

    expect(execute).toHaveBeenCalledTimes(1);
    expect(input.isActive('interact')).toBe(true);
  });
});

describe('DOM wiring', () => {
  it('attaches to an EventTarget and clears state on detach', () => {
    const input = InputManager.getInstance();
    const target = new EventTarget();
    input.attach(target);

    target.dispatchEvent(
      Object.assign(new Event('keydown'), { code: 'KeyW', repeat: false }),
    );
    expect(input.isActive('moveForward')).toBe(true);

    input.detach();
    expect(input.isActive('moveForward')).toBe(false);

    // After detach, events no longer reach the manager.
    target.dispatchEvent(
      Object.assign(new Event('keydown'), { code: 'KeyW', repeat: false }),
    );
    expect(input.isActive('moveForward')).toBe(false);
  });
});
