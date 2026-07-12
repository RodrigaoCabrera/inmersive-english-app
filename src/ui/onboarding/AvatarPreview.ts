import {
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import type { AssetLoader } from '../../scenes/assets/AssetLoader';
import { CharacterAnimator } from '../../scenes/assets/CharacterAnimator';
import { MODEL_SCALE } from '../../scenes/assets/models';

/**
 * Live 3D preview for the avatar picker: the selected character stands on
 * a turntable playing its idle animation, so choosing an avatar shows the
 * exact model you will control in the world.
 */
export class AvatarPreview {
  readonly canvas = document.createElement('canvas');

  private renderer: WebGLRenderer | null = null;
  private readonly scene = new Scene();
  private readonly stage = new Group();
  private readonly camera = new PerspectiveCamera(35, 1, 0.1, 50);
  private animator: CharacterAnimator | null = null;
  private frame = 0;
  private currentUrl: string | null = null;

  constructor(private readonly assets: AssetLoader) {
    this.canvas.style.cssText =
      'width:100%;height:220px;border-radius:14px;display:block;' +
      'background:radial-gradient(circle at 50% 30%, #1a2a45, #0c1626)';
  }

  start(): void {
    if (this.renderer) {
      return;
    }
    this.renderer = new WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.scene.add(this.stage);
    const sky = new HemisphereLight(new Color('#cfe0ff'), new Color('#22344f'), 1.2);
    const key = new DirectionalLight(new Color('#fff1d6'), 2.4);
    key.position.set(2, 4, 3);
    this.scene.add(sky, key);
    this.camera.position.set(0, 1.5, 3.4);
    this.camera.lookAt(0, 0.95, 0);

    let last = performance.now();
    const tick = (now: number): void => {
      const dt = (now - last) / 1000;
      last = now;
      this.stage.rotation.y += dt * 0.8;
      this.animator?.update(dt);
      this.resize();
      this.renderer?.render(this.scene, this.camera);
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  async setAvatar(modelUrl: string): Promise<void> {
    if (modelUrl === this.currentUrl) {
      return;
    }
    this.currentUrl = modelUrl;
    const model = await this.assets.load(modelUrl);
    if (modelUrl !== this.currentUrl) {
      return; // a newer selection won the race
    }
    model.scale.setScalar(MODEL_SCALE.character);
    this.stage.clear();
    this.stage.add(model);
    this.animator = null;
    if (model.animations.length > 0) {
      this.animator = new CharacterAnimator(model);
      this.animator.play('idle');
    }
  }

  dispose(): void {
    cancelAnimationFrame(this.frame);
    this.renderer?.dispose();
    this.renderer = null;
    this.currentUrl = null;
    this.stage.clear();
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.canvas;
    if (!this.renderer || clientWidth === 0 || clientHeight === 0) {
      return;
    }
    const sized =
      this.canvas.width === Math.floor(clientWidth * this.renderer.getPixelRatio());
    if (!sized) {
      this.renderer.setSize(clientWidth, clientHeight, false);
      this.camera.aspect = clientWidth / clientHeight;
      this.camera.updateProjectionMatrix();
    }
  }
}
