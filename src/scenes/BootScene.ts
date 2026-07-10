import {
  BoxGeometry,
  Color,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';

/**
 * Minimal smoke-test scene: a spinning cube.
 * Verifies the Three.js + Vite + TypeScript pipeline end to end.
 * Will be replaced by SceneManager-driven scenes in later phases.
 */
export class BootScene {
  private readonly scene: Scene;
  private readonly camera: PerspectiveCamera;
  private readonly renderer: WebGLRenderer;
  private readonly cube: Mesh;

  constructor(private readonly container: HTMLElement) {
    this.scene = new Scene();
    this.scene.background = new Color(0x0e0e12);

    this.camera = new PerspectiveCamera(60, this.aspect(), 0.1, 100);
    this.camera.position.set(0, 1.2, 3);
    this.camera.lookAt(0, 0, 0);

    this.cube = new Mesh(
      new BoxGeometry(1, 1, 1),
      new MeshStandardMaterial({ color: 0x4f9dff }),
    );
    this.scene.add(this.cube);

    const light = new DirectionalLight(0xffffff, 2);
    light.position.set(2, 3, 4);
    this.scene.add(light);

    this.renderer = new WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(this.renderer.domElement);

    window.addEventListener('resize', this.handleResize);
  }

  start(): void {
    this.renderer.setAnimationLoop((elapsedMs) => {
      const elapsedSeconds = elapsedMs / 1000;
      this.cube.rotation.x = elapsedSeconds * 0.6;
      this.cube.rotation.y = elapsedSeconds * 0.9;
      this.renderer.render(this.scene, this.camera);
    });
  }

  dispose(): void {
    this.renderer.setAnimationLoop(null);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.dispose();
  }

  private aspect(): number {
    return this.container.clientWidth / this.container.clientHeight || 1;
  }

  private readonly handleResize = (): void => {
    this.camera.aspect = this.aspect();
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  };
}
