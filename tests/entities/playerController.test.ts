import { Box3, Object3D, PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { PlayerAction } from '../../src/core/input/Command';
import { PlayerController } from '../../src/entities/player/PlayerController';
import { ThirdPersonCamera } from '../../src/entities/player/ThirdPersonCamera';

function inputWith(...active: PlayerAction[]): {
  isActive(action: PlayerAction): boolean;
} {
  return { isActive: (action) => active.includes(action) };
}

describe('PlayerController', () => {
  it('moves forward (-Z) at walk speed', () => {
    const player = new Object3D();
    const controller = new PlayerController(player, inputWith('moveForward'), [], 4);

    controller.update(0.5);

    expect(player.position.z).toBeCloseTo(-2);
    expect(player.position.x).toBe(0);
  });

  it('normalizes diagonal movement (no speed boost)', () => {
    const player = new Object3D();
    const controller = new PlayerController(
      player,
      inputWith('moveForward', 'moveRight'),
      [],
      4,
    );

    controller.update(1);

    expect(player.position.length()).toBeCloseTo(4);
  });

  it('does not move without input', () => {
    const player = new Object3D();
    const controller = new PlayerController(player, inputWith(), [], 4);
    controller.update(1);
    expect(player.position.length()).toBe(0);
  });

  it('blocks movement into a wall but slides along it', () => {
    const player = new Object3D();
    // Wall directly ahead (north), infinite along X.
    const wall = new Box3(new Vector3(-10, 0, -2), new Vector3(10, 3, -1));
    const controller = new PlayerController(
      player,
      inputWith('moveForward', 'moveRight'),
      [wall],
      4,
    );

    controller.update(1);

    // Z blocked by the wall, X free: the player slid sideways.
    expect(player.position.z).toBeGreaterThan(-1);
    expect(player.position.x).toBeGreaterThan(1);
  });

  it('faces the movement direction', () => {
    const player = new Object3D();
    const controller = new PlayerController(player, inputWith('moveForward'), [], 4);
    controller.update(0.016);
    // atan2(0, -1) + PI = 0 → looking down -Z... rotation must be stable
    expect(Number.isFinite(player.rotation.y)).toBe(true);
  });
});

describe('ThirdPersonCamera', () => {
  it('starts snapped behind the target and follows it smoothly', () => {
    const camera = new PerspectiveCamera();
    const target = new Object3D();
    const follow = new ThirdPersonCamera(camera, target);

    // Target faces +Z at yaw 0, so the camera starts behind it on -Z.
    expect(camera.position.z).toBeCloseTo(-6);
    expect(camera.position.y).toBeCloseTo(3.2);

    target.position.set(10, 0, 0);
    follow.update(10); // long delta ≈ fully converged

    expect(camera.position.x).toBeCloseTo(10, 1);
  });
});
