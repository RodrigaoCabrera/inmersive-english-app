import { Group } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Entity } from '../../src/entities/Entity';
import { EntityFactory } from '../../src/entities/EntityFactory';
import { EntityGroup } from '../../src/entities/EntityGroup';
import { AssetLoader } from '../../src/scenes/assets/AssetLoader';

function makeFactory(loadModel = vi.fn().mockResolvedValue(new Group())): {
  factory: EntityFactory;
  loadModel: ReturnType<typeof vi.fn>;
} {
  return { factory: new EntityFactory(new AssetLoader({ loadModel })), loadModel };
}

describe('EntityFactory', () => {
  it('creates a primitive NPC when no asset is given', async () => {
    const { factory, loadModel } = makeFactory();

    const npc = await factory.create({
      id: 'barista',
      kind: 'npc',
      position: [1, 0, -2],
      interaction: { activityId: 'coffee-shop', radius: 2 },
    });

    expect(loadModel).not.toHaveBeenCalled();
    expect(npc.object3d.name).toBe('barista');
    expect(npc.object3d.position.toArray()).toEqual([1, 0, -2]);
    expect(npc.interaction?.activityId).toBe('coffee-shop');
    expect(npc.solid).toBe(false);
  });

  it('loads the model through AssetLoader when assetUrl is given', async () => {
    const { factory, loadModel } = makeFactory();

    const prop = await factory.create({
      id: 'house',
      kind: 'prop',
      position: [0, 0, 0],
      rotationY: Math.PI / 2,
      assetUrl: '/assets/house.glb',
      solid: true,
    });

    expect(loadModel).toHaveBeenCalledWith('/assets/house.glb');
    expect(prop.object3d.rotation.y).toBeCloseTo(Math.PI / 2);
    expect(prop.solid).toBe(true);
  });

  it('creates an invisible object for triggers', async () => {
    const { factory } = makeFactory();
    const trigger = await factory.create({
      id: 'zone-exit',
      kind: 'trigger',
      position: [5, 0, 5],
    });
    expect(trigger.object3d.children).toHaveLength(0);
    expect(trigger.interaction).toBeNull();
  });
});

describe('EntityGroup (composite)', () => {
  function entity(id: string): Entity {
    return new Entity(id, 'prop', new Group(), null, false);
  }

  it('collects entities across nested groups and keeps Object3D in sync', () => {
    const root = new EntityGroup('root');
    const houses = new EntityGroup('houses');
    const a = entity('house-a');
    const b = entity('house-b');
    const npc = entity('npc-1');

    houses.add(a).add(b);
    root.add(houses).add(npc);

    expect(root.collectEntities().map((e) => e.id)).toEqual([
      'house-a',
      'house-b',
      'npc-1',
    ]);
    expect(root.object3d.children).toContain(houses.object3d);
    expect(houses.object3d.children).toContain(a.object3d);
  });

  it('finds an entity anywhere in the tree', () => {
    const root = new EntityGroup('root');
    const nested = new EntityGroup('nested');
    const target = entity('needle');
    nested.add(target);
    root.add(nested);

    expect(root.findEntity('needle')).toBe(target);
    expect(root.findEntity('missing')).toBeUndefined();
  });
});
