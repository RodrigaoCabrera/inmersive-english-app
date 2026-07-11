import { Group, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { EventBus } from '../../src/core/EventBus';
import type { GameEvents } from '../../src/core/events';
import { EntityFactory } from '../../src/entities/EntityFactory';
import { InteractionSystem } from '../../src/entities/InteractionSystem';
import { AssetLoader } from '../../src/scenes/assets/AssetLoader';
import {
  ZoneBuilder,
  type ZoneDescriptor,
} from '../../src/scenes/zones/ZoneBuilder';

const factory = new EntityFactory(
  new AssetLoader({ loadModel: vi.fn().mockResolvedValue(new Group()) }),
);

const descriptor: ZoneDescriptor = {
  id: 'a1-town',
  groundSize: [40, 40],
  spawn: [0, 0, 5],
  walls: [{ center: [0, 1.5, -10], size: [12, 3, 1] }],
  entities: [
    {
      id: 'barista',
      kind: 'npc',
      position: [3, 0, -5],
      interaction: { activityId: 'coffee-shop', radius: 2 },
    },
    { id: 'crate', kind: 'prop', position: [-3, 0, -4], solid: true },
  ],
};

describe('ZoneBuilder', () => {
  it('assembles ground, lights, walls and entities from a descriptor', async () => {
    const zone = await ZoneBuilder.fromDescriptor(descriptor, factory).build();

    expect(zone.id).toBe('a1-town');
    const names = zone.root.object3d.children.map((child) => child.name);
    expect(names).toContain('ground');
    expect(zone.root.findEntity('barista')).toBeDefined();
    expect(zone.root.findEntity('crate')).toBeDefined();
    expect(zone.spawn).toEqual(new Vector3(0, 0, 5));
  });

  it('collects colliders from walls and solid entities only', async () => {
    const zone = await ZoneBuilder.fromDescriptor(descriptor, factory).build();
    // 1 wall + 1 solid crate; the NPC is not solid.
    expect(zone.colliders).toHaveLength(2);
  });

  it('exposes only entities with an interaction as interactables', async () => {
    const zone = await ZoneBuilder.fromDescriptor(descriptor, factory).build();
    expect(zone.interactables.map((entity) => entity.id)).toEqual(['barista']);
  });
});

describe('InteractionSystem', () => {
  async function setup(): Promise<{
    system: InteractionSystem;
    player: Group;
    bus: EventBus<GameEvents>;
    interact: () => void;
  }> {
    const zone = await ZoneBuilder.fromDescriptor(descriptor, factory).build();
    const player = new Group();
    const bus = new EventBus<GameEvents>();
    let command = { execute: () => {} };
    const system = new InteractionSystem(player, zone.interactables, bus, {
      setCommand: (_action, cmd) => {
        command = cmd;
      },
    });
    return { system, player, bus, interact: () => command.execute() };
  }

  it('targets the NPC only within its interaction radius', async () => {
    const { system, player } = await setup();

    player.position.set(3, 0, -4); // 1m from the barista
    system.update();
    expect(system.currentTarget?.id).toBe('barista');

    player.position.set(3, 0, -10); // 5m away
    system.update();
    expect(system.currentTarget).toBeNull();
  });

  it('stays silent after dispose (zone travel regression)', async () => {
    const { system, player, bus, interact } = await setup();
    const listener = vi.fn();
    bus.on('activity:requested', listener);

    player.position.set(3, 0, -4);
    system.update();
    system.dispose();
    interact();

    expect(listener).not.toHaveBeenCalled();
  });

  it('emits activity:requested on interact only when a target exists', async () => {
    const { system, player, bus, interact } = await setup();
    const listener = vi.fn();
    bus.on('activity:requested', listener);

    interact(); // far away: nothing
    expect(listener).not.toHaveBeenCalled();

    player.position.set(3, 0, -4);
    system.update();
    interact();

    expect(listener).toHaveBeenCalledExactlyOnceWith({ sourceId: 'barista' });
  });
});
