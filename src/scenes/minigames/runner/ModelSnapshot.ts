import {
  AmbientLight,
  DirectionalLight,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
  type Object3D,
} from 'three';
import { fitModelToSize } from '../../assets/fitModel';

/**
 * Renders a model to a small transparent PNG data URL, used by the runner
 * HUD to reveal the correct object after each wave. Owns a tiny offscreen
 * renderer, reused across snapshots; call dispose() with the scene.
 */
export class ModelSnapshot {
  private renderer: WebGLRenderer | null = null;
  private readonly camera = new PerspectiveCamera(40, 1, 0.1, 20);

  constructor(private readonly size = 144) {}

  snapshot(model: Object3D): string {
    if (!this.renderer) {
      this.renderer = new WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
      this.renderer.setSize(this.size, this.size);
      this.camera.position.set(1.4, 1.2, 2.1);
      this.camera.lookAt(0, 0.65, 0);
    }
    const scene = new Scene();
    scene.add(new AmbientLight(0xffffff, 1.2));
    const sun = new DirectionalLight(0xffffff, 2.2);
    sun.position.set(2, 4, 3);
    scene.add(sun);

    fitModelToSize(model, 1.5);
    scene.add(model);
    this.renderer.render(scene, this.camera);
    return this.renderer.domElement.toDataURL();
  }

  dispose(): void {
    this.renderer?.dispose();
    this.renderer = null;
  }
}
