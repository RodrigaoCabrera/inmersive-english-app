import {
  Box3,
  BoxGeometry,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Vector3,
} from 'three';
import type { Entity, EntityDescriptor } from '../../entities/Entity';
import { EntityGroup } from '../../entities/EntityGroup';
import type { EntityFactory } from '../../entities/EntityFactory';

export interface WallDescriptor {
  readonly center: readonly [number, number, number];
  readonly size: readonly [number, number, number];
}

/** Data-driven definition of a zone (will come from content JSON later). */
export interface ZoneDescriptor {
  readonly id: string;
  readonly groundSize: readonly [number, number];
  readonly spawn: readonly [number, number, number];
  readonly walls: readonly WallDescriptor[];
  readonly entities: readonly EntityDescriptor[];
}

/** A fully assembled zone, ready to be added to a scene. */
export interface Zone {
  readonly id: string;
  readonly root: EntityGroup;
  readonly colliders: readonly Box3[];
  readonly interactables: readonly Entity[];
  readonly spawn: Vector3;
}

/**
 * Builder pattern: assembles a zone step by step (ground, lights, walls,
 * entities) and resolves everything asynchronous (models) in build().
 */
export class ZoneBuilder {
  private groundSize: readonly [number, number] = [40, 40];
  private spawn = new Vector3(0, 0, 0);
  private readonly walls: WallDescriptor[] = [];
  private readonly entityDescriptors: EntityDescriptor[] = [];

  constructor(
    private readonly id: string,
    private readonly factory: EntityFactory,
  ) {}

  static fromDescriptor(
    descriptor: ZoneDescriptor,
    factory: EntityFactory,
  ): ZoneBuilder {
    const builder = new ZoneBuilder(descriptor.id, factory)
      .withGround(...descriptor.groundSize)
      .withSpawn(...descriptor.spawn);
    for (const wall of descriptor.walls) {
      builder.withWall(wall);
    }
    for (const entity of descriptor.entities) {
      builder.withEntity(entity);
    }
    return builder;
  }

  withGround(width: number, depth: number): this {
    this.groundSize = [width, depth];
    return this;
  }

  withSpawn(x: number, y: number, z: number): this {
    this.spawn = new Vector3(x, y, z);
    return this;
  }

  withWall(wall: WallDescriptor): this {
    this.walls.push(wall);
    return this;
  }

  withEntity(descriptor: EntityDescriptor): this {
    this.entityDescriptors.push(descriptor);
    return this;
  }

  async build(): Promise<Zone> {
    const root = new EntityGroup(this.id);
    const colliders: Box3[] = [];

    root.object3d.add(...createLights());
    root.object3d.add(createGround(this.groundSize));

    for (const wall of this.walls) {
      const { mesh, collider } = createWall(wall);
      root.object3d.add(mesh);
      colliders.push(collider);
    }

    const entities = await Promise.all(
      this.entityDescriptors.map((descriptor) => this.factory.create(descriptor)),
    );
    for (const entity of entities) {
      root.add(entity);
      if (entity.solid) {
        colliders.push(new Box3().setFromObject(entity.object3d));
      }
    }

    return {
      id: this.id,
      root,
      colliders,
      interactables: entities.filter((entity) => entity.interaction !== null),
      spawn: this.spawn.clone(),
    };
  }
}

function createLights(): [HemisphereLight, DirectionalLight] {
  // Sky/ground bounce plus a shadow-casting sun.
  const hemisphere = new HemisphereLight(0xbfd9ff, 0x7a9b6a, 0.9);
  const sun = new DirectionalLight(0xfff2d9, 2.2);
  sun.position.set(18, 30, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -45;
  sun.shadow.camera.right = 45;
  sun.shadow.camera.top = 45;
  sun.shadow.camera.bottom = -45;
  sun.shadow.camera.far = 90;
  return [hemisphere, sun];
}

function createGround([width, depth]: readonly [number, number]): Mesh {
  const ground = new Mesh(
    new PlaneGeometry(width, depth),
    new MeshStandardMaterial({ color: 0x69a15e }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.name = 'ground';
  ground.receiveShadow = true;
  return ground;
}

/** Walls render as hedges (world/garden boundaries) and block movement. */
function createWall(wall: WallDescriptor): { mesh: Mesh; collider: Box3 } {
  const mesh = new Mesh(
    new BoxGeometry(...wall.size),
    new MeshStandardMaterial({ color: 0x3f6d33 }),
  );
  mesh.position.set(...wall.center);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return { mesh, collider: new Box3().setFromObject(mesh) };
}
