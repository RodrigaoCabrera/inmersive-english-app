import { Vector3, type Object3D, type PerspectiveCamera } from 'three';
import type { Updatable } from '../../core/GameEngine';
import { PLAYER } from '../../config/player';

/**
 * Follows the player from behind/above with exponential smoothing
 * (frame-rate independent) and looks at the player's upper body.
 */
export class ThirdPersonCamera implements Updatable {
  private readonly desired = new Vector3();
  private readonly lookTarget = new Vector3();

  constructor(
    private readonly camera: PerspectiveCamera,
    private readonly target: Object3D,
  ) {
    this.update(Number.POSITIVE_INFINITY); // start snapped to the target
  }

  update(deltaSeconds: number): void {
    const { offset, lookAtHeight, smoothing } = PLAYER.camera;
    this.desired.set(
      this.target.position.x + offset.x,
      this.target.position.y + offset.y,
      this.target.position.z + offset.z,
    );

    const blend = 1 - Math.exp(-smoothing * deltaSeconds);
    this.camera.position.lerp(this.desired, blend);

    this.lookTarget.copy(this.target.position);
    this.lookTarget.y += lookAtHeight;
    this.camera.lookAt(this.lookTarget);
  }
}
