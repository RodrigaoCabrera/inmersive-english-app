import { describe, expect, it } from 'vitest';
import { Object3D, PerspectiveCamera } from 'three';
import { ThirdPersonCamera } from '../../src/entities/player/ThirdPersonCamera';
import { PLAYER } from '../../src/config/player';

function setup(playerYaw: number): {
  camera: PerspectiveCamera;
  player: Object3D;
  rig: ThirdPersonCamera;
} {
  const camera = new PerspectiveCamera(60, 16 / 9, 0.1, 200);
  const player = new Object3D();
  player.rotation.y = playerYaw;
  const rig = new ThirdPersonCamera(camera, player);
  return { camera, player, rig };
}

describe('ThirdPersonCamera', () => {
  it('starts snapped behind the player facing +Z', () => {
    const { camera } = setup(0);
    // Facing +Z: behind is -Z.
    expect(camera.position.z).toBeCloseTo(-PLAYER.camera.distance);
    expect(camera.position.y).toBeCloseTo(PLAYER.camera.height);
  });

  it('orbits behind the player after they turn around (walking "backward")', () => {
    const { camera, player, rig } = setup(0);
    // Player turns 180° (pressing S makes the character face the camera).
    player.rotation.y = Math.PI;
    for (let i = 0; i < 300; i++) {
      rig.update(1 / 60);
    }
    // Camera must have swung around: now on +Z, behind the new facing.
    expect(camera.position.z).toBeCloseTo(PLAYER.camera.distance, 1);
    expect(Math.abs(camera.position.x)).toBeLessThan(0.1);
  });

  it('takes the shortest arc when the player turns past ±180°', () => {
    const { camera, player, rig } = setup(Math.PI * 0.9);
    player.rotation.y = -Math.PI * 0.9; // 36° apart through the back
    rig.update(1 / 60);
    const after = Math.atan2(-camera.position.x, -camera.position.z);
    // One small step must stay near the boundary, not sweep through 0.
    expect(Math.abs(after)).toBeGreaterThan(Math.PI * 0.85);
  });
});
