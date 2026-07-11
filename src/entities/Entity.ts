import type { Object3D } from 'three';

export type EntityKind = 'npc' | 'prop' | 'trigger';

/** How the player can interact with an entity in the world. */
export interface InteractionSpec {
  /** Activity launched when the player interacts (content id). */
  readonly activityId: string;
  /** Distance within which interaction becomes available (meters). */
  readonly radius: number;
}

/** Data-driven description of a world entity (comes from zone content). */
export interface EntityDescriptor {
  readonly id: string;
  readonly kind: EntityKind;
  readonly position: readonly [number, number, number];
  readonly rotationY?: number;
  /** GLTF/GLB to load; omitted → primitive placeholder for the kind. */
  readonly assetUrl?: string;
  /** Uniform scale applied to the model (asset packs vary in units). */
  readonly scale?: number;
  /** Animation clip looped while the entity is idle (default "idle"). */
  readonly idleClip?: string;
  readonly interaction?: InteractionSpec;
  /** Solid entities block player movement. */
  readonly solid?: boolean;
}

/**
 * Composite leaf: a concrete thing in the world wrapping its Object3D.
 * See EntityGroup for the composite node.
 */
export class Entity {
  constructor(
    readonly id: string,
    readonly kind: EntityKind,
    readonly object3d: Object3D,
    readonly interaction: InteractionSpec | null,
    readonly solid: boolean,
    readonly idleClip: string = 'idle',
  ) {}

  collectEntities(): readonly Entity[] {
    return [this];
  }

  findEntity(id: string): Entity | undefined {
    return this.id === id ? this : undefined;
  }
}

/** Uniform view over leaves (Entity) and groups (EntityGroup). */
export interface WorldNode {
  readonly id: string;
  readonly object3d: Object3D;
  collectEntities(): readonly Entity[];
  findEntity(id: string): Entity | undefined;
}
