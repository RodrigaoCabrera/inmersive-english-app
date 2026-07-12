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
  it('drives forward along the facing (+Z at yaw 0) at walk speed', () => {
    const player = new Object3D();
    const controller = new PlayerController(player, inputWith('moveForward'), [], 4);

    controller.update(0.5);

    expect(player.position.z).toBeCloseTo(2);
    expect(player.position.x).toBeCloseTo(0);
  });

  it('drives backward opposite the facing', () => {
    const player = new Object3D();
    const controller = new PlayerController(player, inputWith('moveBackward'), [], 4);

    controller.update(0.5);

    expect(player.position.z).toBeCloseTo(-2);
  });

  it('turns left on A (yaw up) and right on D (yaw down), cumulatively', () => {
    const left = new Object3D();
    const leftCtl = new PlayerController(left, inputWith('moveLeft'), [], 4, 2);
    leftCtl.update(0.5);
    leftCtl.update(0.5);
    expect(left.rotation.y).toBeCloseTo(2); // 2 rad/s over 1s total

    const right = new Object3D();
    const rightCtl = new PlayerController(right, inputWith('moveRight'), [], 4, 2);
    rightCtl.update(0.5);
    expect(right.rotation.y).toBeCloseTo(-1);
  });

  it('turning in place does not translate the player', () => {
    const player = new Object3D();
    const controller = new PlayerController(player, inputWith('moveLeft'), [], 4);
    controller.update(0.5);
    expect(player.position.length()).toBe(0);
  });

  it('drives in the direction it faces after turning', () => {
    const player = new Object3D();
    player.rotation.y = Math.PI / 2; // forward = +X
    const controller = new PlayerController(player, inputWith('moveForward'), [], 4);

    controller.update(0.5);

    expect(player.position.x).toBeCloseTo(2);
    expect(player.position.z).toBeCloseTo(0);
  });

  it('does not move without input', () => {
    const player = new Object3D();
    const controller = new PlayerController(player, inputWith(), [], 4);
    controller.update(1);
    expect(player.position.length()).toBe(0);
  });

  it('blocks movement into a wall but slides along it', () => {
    const player = new Object3D();
    player.rotation.y = Math.PI / 4; // forward = (+X, +Z) diagonal
    // Wall on the +Z side, infinite along X.
    const wall = new Box3(new Vector3(-10, 0, 1), new Vector3(10, 3, 2));
    const controller = new PlayerController(
      player,
      inputWith('moveForward'),
      [wall],
      4,
    );

    controller.update(1);

    // Z blocked by the wall, X free: the player slid sideways.
    expect(player.position.z).toBeLessThan(1);
    expect(player.position.x).toBeGreaterThan(1);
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
