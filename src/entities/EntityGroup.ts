import { Group } from 'three';
import type { Entity, WorldNode } from './Entity';

/**
 * Composite pattern: a named group of world nodes. Adding a node also
 * parents its Object3D, so the game graph and the Three.js scene graph
 * stay in sync.
 */
export class EntityGroup implements WorldNode {
  readonly object3d = new Group();
  private readonly children: WorldNode[] = [];

  constructor(readonly id: string) {
    this.object3d.name = id;
  }

  add(node: WorldNode): this {
    this.children.push(node);
    this.object3d.add(node.object3d);
    return this;
  }

  collectEntities(): readonly Entity[] {
    return this.children.flatMap((child) => child.collectEntities());
  }

  findEntity(id: string): Entity | undefined {
    for (const child of this.children) {
      const found = child.findEntity(id);
      if (found) {
        return found;
      }
    }
    return undefined;
  }
}
