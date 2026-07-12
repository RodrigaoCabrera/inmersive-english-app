import { Vector3, type Object3D, type PerspectiveCamera } from 'three';
import type { Updatable } from '../../core/GameEngine';
import { PLAYER } from '../../config/player';

/**
 * Follows from behind the player's facing direction (orbiting smoothly as
 * they turn), so walking toward the camera is impossible: you always see
 * where you are going. Position and yaw use exponential smoothing
 * (frame-rate independent); yaw is slower for a cinematic swing.
 */
export class ThirdPersonCamera implements Updatable {
  private readonly desired = new Vector3();
  private readonly lookTarget = new Vector3();
  private yaw: number;

  constructor(
    private readonly camera: PerspectiveCamera,
    private readonly target: Object3D,
  ) {
    this.yaw = target.rotation.y;
    this.update(Number.POSITIVE_INFINITY); // start snapped to the target
  }

  update(deltaSeconds: number): void {
    const { distance, height, lookAtHeight, smoothing, yawSmoothing } =
      PLAYER.camera;

    // Shortest-path blend toward the player's facing angle.
    const diff = this.target.rotation.y - this.yaw;
    const shortest = Math.atan2(Math.sin(diff), Math.cos(diff));
    this.yaw += shortest * (1 - Math.exp(-yawSmoothing * deltaSeconds));

    // Characters face +Z at yaw 0, so "behind" is -Z rotated by yaw.
    this.desired.set(
      this.target.position.x - Math.sin(this.yaw) * distance,
      this.target.position.y + height,
      this.target.position.z - Math.cos(this.yaw) * distance,
    );

    const blend = 1 - Math.exp(-smoothing * deltaSeconds);
    this.camera.position.lerp(this.desired, blend);

    this.lookTarget.copy(this.target.position);
    this.lookTarget.y += lookAtHeight;
    this.camera.lookAt(this.lookTarget);
  }
}
