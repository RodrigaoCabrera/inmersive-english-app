import {
  BoxGeometry,
  CapsuleGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
} from 'three';
import type { AssetLoader } from '../scenes/assets/AssetLoader';
import { Entity, type EntityDescriptor, type EntityKind } from './Entity';

/**
 * Factory pattern: builds world entities from data descriptors. Models are
 * loaded through AssetLoader when an assetUrl is given; otherwise each kind
 * gets a recognizable primitive, so zones are playable before art exists.
 */
export class EntityFactory {
  constructor(readonly assets: AssetLoader) {}

  async create(descriptor: EntityDescriptor): Promise<Entity> {
    const object3d = descriptor.assetUrl
      ? await this.assets.load(descriptor.assetUrl)
      : createPrimitiveFor(descriptor.kind);

    object3d.name = descriptor.id;
    object3d.position.set(...descriptor.position);
    if (descriptor.rotationY !== undefined) {
      object3d.rotation.y = descriptor.rotationY;
    }
    if (descriptor.scale !== undefined) {
      object3d.scale.setScalar(descriptor.scale);
    }
    enableShadows(object3d);

    return new Entity(
      descriptor.id,
      descriptor.kind,
      object3d,
      descriptor.interaction ?? null,
      descriptor.solid ?? false,
      descriptor.idleClip ?? 'idle',
    );
  }
}

function enableShadows(object3d: Object3D): void {
  object3d.traverse((child) => {
    child.castShadow = true;
    child.receiveShadow = true;
  });
}

/** Gray-box stand-ins: capsule+head for NPCs, box for props, empty for triggers. */
function createPrimitiveFor(kind: EntityKind): Object3D {
  switch (kind) {
    case 'npc': {
      const npc = new Group();
      const body = new Mesh(
        new CapsuleGeometry(0.35, 0.9, 4, 12),
        new MeshStandardMaterial({ color: 0xe0a34f }),
      );
      body.position.y = 0.8;
      const head = new Mesh(
        new SphereGeometry(0.25, 16, 12),
        new MeshStandardMaterial({ color: 0xf2cf9a }),
      );
      head.position.y = 1.65;
      npc.add(body, head);
      return npc;
    }
    case 'prop': {
      const mesh = new Mesh(
        new BoxGeometry(1, 1, 1),
        new MeshStandardMaterial({ color: 0x8fa3b8 }),
      );
      mesh.position.y = 0.5;
      const wrapper = new Group();
      wrapper.add(mesh);
      return wrapper;
    }
    case 'trigger':
      // Invisible marker; interaction radius does the work.
      return new Object3D();
  }
}
