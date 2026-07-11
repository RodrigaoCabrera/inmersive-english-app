import type { ZoneDescriptor } from './ZoneBuilder';

/**
 * Zone layouts, one per CEFR level in the MVP. Gray-box until real
 * Kenney/Quaternius assets are curated per theme.
 */

export const A1_ZONE: ZoneDescriptor = {
  id: 'a1-town',
  groundSize: [60, 60],
  spawn: [0, 0, 8],
  walls: [
    { center: [0, 1.5, -30], size: [60, 3, 1] },
    { center: [0, 1.5, 30], size: [60, 3, 1] },
    { center: [-30, 1.5, 0], size: [1, 3, 60] },
    { center: [30, 1.5, 0], size: [1, 3, 60] },
    // Coffee shop facade with a gap as the entrance.
    { center: [-8, 1.5, -6], size: [6, 3, 0.5] },
    { center: [2, 1.5, -6], size: [6, 3, 0.5] },
  ],
  entities: [
    {
      id: 'barista',
      kind: 'npc',
      position: [-3, 0, -9],
      interaction: { activityId: 'coffee-shop', radius: 2.5 },
    },
    {
      id: 'runner-coach',
      kind: 'npc',
      position: [8, 0, -2],
      rotationY: Math.PI,
      interaction: { activityId: 'vocabulary-runner', radius: 2.5 },
    },
    {
      id: 'listening-coach',
      kind: 'npc',
      position: [14, 0, 6],
      rotationY: -Math.PI / 2,
      interaction: { activityId: 'listening-runner', radius: 2.5 },
    },
    {
      id: 'portal-a2',
      kind: 'prop',
      position: [6, 0, 14],
      interaction: { activityId: 'travel', radius: 2.5 },
    },
    { id: 'crate-1', kind: 'prop', position: [5, 0, 4], solid: true },
    { id: 'crate-2', kind: 'prop', position: [6.2, 0, 4.4], solid: true },
    { id: 'lamp', kind: 'prop', position: [-6, 0, 2], solid: true },
  ],
};

export const A2_ZONE: ZoneDescriptor = {
  id: 'a2-harbor',
  groundSize: [40, 40],
  spawn: [0, 0, 6],
  walls: [
    { center: [0, 1.5, -20], size: [40, 3, 1] },
    { center: [0, 1.5, 20], size: [40, 3, 1] },
    { center: [-20, 1.5, 0], size: [1, 3, 40] },
    { center: [20, 1.5, 0], size: [1, 3, 40] },
  ],
  entities: [
    {
      id: 'runner-coach',
      kind: 'npc',
      position: [6, 0, -4],
      rotationY: Math.PI,
      interaction: { activityId: 'vocabulary-runner', radius: 2.5 },
    },
    {
      id: 'listening-coach',
      kind: 'npc',
      position: [-6, 0, -4],
      rotationY: Math.PI,
      interaction: { activityId: 'listening-runner', radius: 2.5 },
    },
    {
      id: 'portal-a1',
      kind: 'prop',
      position: [0, 0, 12],
      interaction: { activityId: 'travel', radius: 2.5 },
    },
    { id: 'crate-a2', kind: 'prop', position: [3, 0, 3], solid: true },
  ],
};
