import { Box3, Vector3, type Object3D } from 'three';
import type { Updatable } from '../../core/GameEngine';
import type { PlayerAction } from '../../core/input/Command';
import { PLAYER } from '../../config/player';

/** The slice of InputManager the controller polls (test double friendly). */
export interface MovementInput {
  isActive(action: PlayerAction): boolean;
}

/**
 * Third-person movement with axis-separated AABB collision: X and Z are
 * resolved independently so the player slides along walls instead of
 * sticking to them. The player faces its movement direction.
 */
export class PlayerController implements Updatable {
  private readonly candidate = new Vector3();
  private moving = false;

  constructor(
    private readonly player: Object3D,
    private readonly input: MovementInput,
    private readonly colliders: readonly Box3[],
    private readonly speed: number = PLAYER.walkSpeed,
  ) {}

  update(deltaSeconds: number): void {
    const directionX =
      (this.input.isActive('moveRight') ? 1 : 0) -
      (this.input.isActive('moveLeft') ? 1 : 0);
    const directionZ =
      (this.input.isActive('moveBackward') ? 1 : 0) -
      (this.input.isActive('moveForward') ? 1 : 0);

    this.moving = directionX !== 0 || directionZ !== 0;
    if (!this.moving) {
      return;
    }

    const length = Math.hypot(directionX, directionZ);
    const stepX = (directionX / length) * this.speed * deltaSeconds;
    const stepZ = (directionZ / length) * this.speed * deltaSeconds;

    // Substep so a single move never exceeds half the player radius,
    // preventing tunneling through thin walls on large deltas.
    const stepLength = this.speed * deltaSeconds;
    const substeps = Math.max(1, Math.ceil(stepLength / (PLAYER.radius / 2)));
    const position = this.player.position;
    for (let i = 0; i < substeps; i++) {
      this.candidate.set(position.x + stepX / substeps, position.y, position.z);
      if (!this.collides(this.candidate)) {
        position.x = this.candidate.x;
      }
      this.candidate.set(position.x, position.y, position.z + stepZ / substeps);
      if (!this.collides(this.candidate)) {
        position.z = this.candidate.z;
      }
    }

    // Character models face +Z at rest, so no extra offset is needed.
    this.player.rotation.y = Math.atan2(directionX, directionZ);
  }

  /** True while the player has movement input (drives walk animation). */
  get isMoving(): boolean {
    return this.moving;
  }

  private collides(candidate: Vector3): boolean {
    const playerBox = new Box3().setFromCenterAndSize(
      new Vector3(candidate.x, PLAYER.height / 2, candidate.z),
      new Vector3(PLAYER.radius * 2, PLAYER.height, PLAYER.radius * 2),
    );
    return this.colliders.some((collider) => collider.intersectsBox(playerBox));
  }
}
