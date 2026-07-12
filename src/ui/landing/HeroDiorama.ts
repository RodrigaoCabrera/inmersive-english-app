import {
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { MODELS, MODEL_SCALE } from '../../scenes/assets/models';
import type { AssetLoader } from '../../scenes/assets/AssetLoader';

interface DioramaPiece {
  readonly url: string;
  readonly position: [number, number, number];
  readonly rotationY?: number;
  readonly scale: number;
}

/** The hero vignette: the café corner of the A1 town, real game assets. */
const PIECES: readonly DioramaPiece[] = [
  { url: MODELS.roads.straight, position: [-5, 0, 2], scale: MODEL_SCALE.road },
  { url: MODELS.roads.straight, position: [0, 0, 2], scale: MODEL_SCALE.road },
  { url: MODELS.roads.straight, position: [5, 0, 2], scale: MODEL_SCALE.road },
  {
    url: MODELS.buildings.cafe,
    position: [-2.5, 0, -4],
    rotationY: Math.PI / 12,
    scale: MODEL_SCALE.commercial,
  },
  {
    url: MODELS.props.treeLarge,
    position: [4.5, 0, -3.5],
    scale: MODEL_SCALE.suburban,
  },
  {
    url: MODELS.props.treeSmall,
    position: [-7, 0, -1.5],
    scale: MODEL_SCALE.suburban,
  },
  {
    url: MODELS.vehicles.sedan,
    position: [2.2, 0, 2],
    rotationY: Math.PI / 2,
    scale: MODEL_SCALE.vehicle,
  },
  {
    url: MODELS.characters.barista,
    position: [-1.6, 0, -0.8],
    rotationY: Math.PI / 6,
    scale: MODEL_SCALE.character,
  },
  {
    url: MODELS.characters.player,
    position: [0.4, 0, -0.2],
    rotationY: -Math.PI / 8,
    scale: MODEL_SCALE.character,
  },
];

/**
 * Slowly-rotating 3D vignette rendered behind the hero copy. Owns a small
 * renderer separate from the game's; `dispose()` stops the loop and frees
 * the GL context (shared geometries stay alive in the AssetLoader cache).
 */
export class HeroDiorama {
  private renderer: WebGLRenderer | null = null;
  private frame = 0;
  private readonly scene = new Scene();
  private readonly stage = new Group();
  private readonly camera = new PerspectiveCamera(38, 1, 0.1, 100);
  private readonly onResize = (): void => this.resize();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly assets: AssetLoader,
  ) {}

  start(): void {
    this.renderer = new WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.scene.add(this.stage);
    const sky = new HemisphereLight(new Color('#bcd6ff'), new Color('#22344f'), 1.1);
    const sun = new DirectionalLight(new Color('#ffe9c4'), 2.2);
    sun.position.set(6, 10, 4);
    this.scene.add(sky, sun);

    this.camera.position.set(8.5, 5.5, 11);
    this.camera.lookAt(0, 1.1, 0);

    void this.loadPieces();
    window.addEventListener('resize', this.onResize);
    this.resize();

    let last = performance.now();
    const tick = (now: number): void => {
      const dt = (now - last) / 1000;
      last = now;
      this.stage.rotation.y += dt * 0.12;
      this.renderer?.render(this.scene, this.camera);
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  dispose(): void {
    cancelAnimationFrame(this.frame);
    window.removeEventListener('resize', this.onResize);
    this.renderer?.dispose();
    this.renderer = null;
  }

  private async loadPieces(): Promise<void> {
    const loaded = await Promise.all(
      PIECES.map(async (piece) => ({ piece, model: await this.assets.load(piece.url) })),
    );
    for (const { piece, model } of loaded) {
      model.position.set(...piece.position);
      model.rotation.y = piece.rotationY ?? 0;
      model.scale.setScalar(piece.scale);
      this.stage.add(model);
    }
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.canvas;
    if (!this.renderer || clientWidth === 0 || clientHeight === 0) {
      return;
    }
    this.renderer.setSize(clientWidth, clientHeight, false);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
  }
}
