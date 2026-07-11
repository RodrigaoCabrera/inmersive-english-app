import type { Object3D } from 'three';
import type { EventBus } from '../core/EventBus';
import type { GameEvents } from '../core/events';
import type { Updatable } from '../core/GameEngine';
import type { Entity } from './Entity';

export interface CommandRegistry {
  setCommand(action: 'interact', command: { execute(): void }): void;
}

/**
 * Tracks the nearest interactable entity within its interaction radius and
 * emits `activity:requested` when the player triggers the interact command.
 * UI reads `currentTarget` to show the "press E" hint.
 */
export class InteractionSystem implements Updatable {
  private target: Entity | null = null;
  private disposed = false;

  constructor(
    private readonly player: Object3D,
    private readonly interactables: readonly Entity[],
    private readonly bus: EventBus<GameEvents>,
    input: CommandRegistry,
  ) {
    input.setCommand('interact', { execute: () => this.tryInteract() });
  }

  get currentTarget(): Entity | null {
    return this.target;
  }

  update(): void {
    let nearest: Entity | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const entity of this.interactables) {
      const interaction = entity.interaction;
      if (!interaction) {
        continue;
      }
      const distance = this.player.position.distanceTo(entity.object3d.position);
      if (distance <= interaction.radius && distance < nearestDistance) {
        nearest = entity;
        nearestDistance = distance;
      }
    }
    this.target = nearest;
  }

  /**
   * Marks the system inert. The interact command stays registered but does
   * nothing; a newly loaded scene overwrites it with its own system.
   * (Never reset the global binding here: scene switches load the next
   * scene before disposing the previous one.)
   */
  dispose(): void {
    this.disposed = true;
    this.target = null;
  }

  private tryInteract(): void {
    if (this.target && !this.disposed) {
      this.bus.emit('activity:requested', { sourceId: this.target.id });
    }
  }
}
