import { Box3, Vector3, type Object3D } from 'three';
import type { Updatable } from '../../core/GameEngine';
import type { PlayerAction } from '../../core/input/Command';
import { PLAYER } from '../../config/player';

/** The slice of InputManager the controller polls (test double friendly). */
export interface MovementInput {
  isActive(action: PlayerAction): boolean;
}

/**
 * Third-person tank controls: A/D turn the character in place (cumulative),
 * W/S drive along its current facing — never a fixed world direction. This
 * pairs with the follow camera (always behind the player), so "forward" is
 * always where you are looking. Movement uses axis-separated AABB collision
 * so the player slides along walls instead of sticking.
 *
 * Facing convention: characters face +Z at yaw 0, so the forward vector is
 * (sin yaw, 0, cos yaw). Turning left (A) increases yaw; right (D) decreases.
 */
export class PlayerController implements Updatable {
  private readonly candidate = new Vector3();
  private moving = false;

  constructor(
    private readonly player: Object3D,
    private readonly input: MovementInput,
    private readonly colliders: readonly Box3[],
    private readonly speed: number = PLAYER.walkSpeed,
    private readonly turnSpeed: number = PLAYER.turnSpeed,
  ) {}

  update(deltaSeconds: number): void {
    const turn =
      (this.input.isActive('moveLeft') ? 1 : 0) -
      (this.input.isActive('moveRight') ? 1 : 0);
    const drive =
      (this.input.isActive('moveForward') ? 1 : 0) -
      (this.input.isActive('moveBackward') ? 1 : 0);

    if (turn !== 0) {
      this.player.rotation.y += turn * this.turnSpeed * deltaSeconds;
    }

    // Turning in place still animates as walking, but only driving moves.
    this.moving = drive !== 0 || turn !== 0;
    if (drive === 0) {
      return;
    }

    const yaw = this.player.rotation.y;
    const stepX = Math.sin(yaw) * drive * this.speed * deltaSeconds;
    const stepZ = Math.cos(yaw) * drive * this.speed * deltaSeconds;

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
  }

  /** True while the player is walking or turning (drives walk animation). */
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
