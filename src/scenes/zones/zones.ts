import { MODELS, MODEL_SCALE } from '../assets/models';
import type { ZoneDescriptor } from './ZoneBuilder';

/**
 * Zone layouts, one per CEFR level. Built from Kenney CC0 models
 * (see public/assets/models/LICENSE-kenney.txt).
 */

const CHARACTER = MODEL_SCALE.character;
const BUILDING = MODEL_SCALE.suburban;
const VEHICLE = MODEL_SCALE.vehicle;

export const A1_ZONE: ZoneDescriptor = {
  id: 'a1-town',
  groundSize: [60, 60],
  spawn: [0, 0, 8],
  // Perimeter hedges keep the player inside the town.
  walls: [
    { center: [0, 0.6, -30], size: [60, 1.2, 1] },
    { center: [0, 0.6, 30], size: [60, 1.2, 1] },
    { center: [-30, 0.6, 0], size: [1, 1.2, 60] },
    { center: [30, 0.6, 0], size: [1, 1.2, 60] },
  ],
  entities: [
    // --- coffee shop corner -------------------------------------------
    {
      id: 'cafe-building',
      kind: 'prop',
      position: [-9, 0, -14],
      assetUrl: MODELS.buildings.cafe,
      scale: MODEL_SCALE.commercial,
      solid: true,
    },
    {
      // Sam uses a wheelchair (Kenney's rigs include seated idles).
      id: 'barista',
      kind: 'npc',
      position: [-6, 0, -8],
      assetUrl: MODELS.characters.barista,
      scale: CHARACTER,
      idleClip: 'wheelchair-sit',
      interaction: { activityId: 'coffee-shop', radius: 2.5 },
    },
    {
      id: 'barista-wheelchair',
      kind: 'prop',
      position: [-6, 0, -8],
      assetUrl: MODELS.props.wheelchair,
      scale: CHARACTER,
    },
    // --- activity coaches ----------------------------------------------
    {
      id: 'runner-coach',
      kind: 'npc',
      position: [8, 0, -2],
      rotationY: Math.PI,
      assetUrl: MODELS.characters.runnerCoach,
      scale: CHARACTER,
      interaction: { activityId: 'vocabulary-runner', radius: 2.5 },
    },
    {
      id: 'listening-coach',
      kind: 'npc',
      position: [14, 0, 6],
      rotationY: -Math.PI / 2,
      assetUrl: MODELS.characters.listeningCoach,
      scale: CHARACTER,
      interaction: { activityId: 'listening-runner', radius: 2.5 },
    },
    // --- travel portal: the van to the next town -----------------------
    {
      id: 'portal-a2',
      kind: 'prop',
      position: [6, 0, 16],
      rotationY: Math.PI / 2,
      assetUrl: MODELS.vehicles.van,
      scale: VEHICLE,
      solid: true,
      interaction: { activityId: 'travel', radius: 3 },
    },
    // --- houses around town ---------------------------------------------
    { id: 'house-1', kind: 'prop', position: [-20, 0, -18], rotationY: Math.PI / 8, assetUrl: MODELS.buildings.houseA, scale: BUILDING, solid: true },
    { id: 'house-2', kind: 'prop', position: [14, 0, -20], assetUrl: MODELS.buildings.houseE, scale: BUILDING, solid: true },
    { id: 'house-3', kind: 'prop', position: [23, 0, -6], rotationY: -Math.PI / 2, assetUrl: MODELS.buildings.houseH, scale: BUILDING, solid: true },
    { id: 'house-4', kind: 'prop', position: [-22, 0, 8], rotationY: Math.PI / 2, assetUrl: MODELS.buildings.houseM, scale: BUILDING, solid: true },
    { id: 'house-5', kind: 'prop', position: [14, 0, 20], rotationY: Math.PI, assetUrl: MODELS.buildings.houseQ, scale: BUILDING, solid: true },
    // --- greenery ---------------------------------------------------------
    { id: 'tree-1', kind: 'prop', position: [-14, 0, -4], assetUrl: MODELS.props.treeLarge, scale: BUILDING },
    { id: 'tree-2', kind: 'prop', position: [4, 0, -18], assetUrl: MODELS.props.treeSmall, scale: BUILDING },
    { id: 'tree-3', kind: 'prop', position: [20, 0, 12], assetUrl: MODELS.props.treeLarge, scale: BUILDING },
    { id: 'tree-4', kind: 'prop', position: [-8, 0, 18], assetUrl: MODELS.props.treeSmall, scale: BUILDING },
    { id: 'tree-5', kind: 'prop', position: [-24, 0, 22], assetUrl: MODELS.props.treeLarge, scale: BUILDING },
    { id: 'tree-6', kind: 'prop', position: [26, 0, -20], assetUrl: MODELS.props.treeSmall, scale: BUILDING },
    { id: 'planter-1', kind: 'prop', position: [2, 0, 5], assetUrl: MODELS.props.planter, scale: BUILDING },
  ],
};

export const A2_ZONE: ZoneDescriptor = {
  id: 'a2-downtown',
  groundSize: [40, 40],
  spawn: [0, 0, 6],
  walls: [
    { center: [0, 0.6, -20], size: [40, 1.2, 1] },
    { center: [0, 0.6, 20], size: [40, 1.2, 1] },
    { center: [-20, 0.6, 0], size: [1, 1.2, 40] },
    { center: [20, 0.6, 0], size: [1, 1.2, 40] },
  ],
  entities: [
    { id: 'shop-1', kind: 'prop', position: [-9, 0, -12], assetUrl: MODELS.buildings.shop, scale: MODEL_SCALE.commercial, solid: true },
    { id: 'house-a2', kind: 'prop', position: [11, 0, -13], rotationY: Math.PI / 6, assetUrl: MODELS.buildings.houseH, scale: BUILDING, solid: true },
    {
      id: 'runner-coach',
      kind: 'npc',
      position: [6, 0, -4],
      rotationY: Math.PI,
      assetUrl: MODELS.characters.runnerCoach,
      scale: CHARACTER,
      interaction: { activityId: 'vocabulary-runner', radius: 2.5 },
    },
    {
      id: 'listening-coach',
      kind: 'npc',
      position: [-6, 0, -4],
      rotationY: Math.PI,
      assetUrl: MODELS.characters.listeningCoach,
      scale: CHARACTER,
      interaction: { activityId: 'listening-runner', radius: 2.5 },
    },
    {
      id: 'portal-a1',
      kind: 'prop',
      position: [0, 0, 13],
      rotationY: -Math.PI / 2,
      assetUrl: MODELS.vehicles.taxi,
      scale: VEHICLE,
      solid: true,
      interaction: { activityId: 'travel', radius: 3 },
    },
    { id: 'tree-a2-1', kind: 'prop', position: [-13, 0, 4], assetUrl: MODELS.props.treeLarge, scale: BUILDING },
    { id: 'tree-a2-2', kind: 'prop', position: [14, 0, 6], assetUrl: MODELS.props.treeSmall, scale: BUILDING },
  ],
};
