import type { Camera, Material, Mesh, Scene } from 'three';
import type { Renderable, Updatable } from '../core/GameEngine';

/** A self-contained screen of the game (a zone, a minigame...). */
export interface GameScene {
  readonly id: string;
  readonly scene: Scene;
  readonly camera: Camera;
  /** Build content (async assets included) before the scene is shown. */
  load(): Promise<void>;
  update(deltaSeconds: number): void;
  /** Scene-specific cleanup (listeners, timers...). GPU resources are
   * released by SceneManager via disposeSceneResources. */
  dispose(): void;
}

/** The slice of WebGLRenderer that SceneManager needs (test double friendly). */
export interface SceneRenderer {
  render(scene: Scene, camera: Camera): void;
}

/**
 * Owns the active scene: loads the next one, then disposes the previous
 * (its own cleanup plus all GPU geometries/materials) so switching zones
 * never leaks GPU memory.
 */
export class SceneManager implements Updatable, Renderable {
  private current: GameScene | null = null;

  constructor(private readonly renderer: SceneRenderer) {}

  get currentScene(): GameScene | null {
    return this.current;
  }

  async switchTo(next: GameScene): Promise<void> {
    await next.load();
    const previous = this.current;
    this.current = next;
    if (previous) {
      previous.dispose();
      disposeSceneResources(previous.scene);
    }
  }

  update(deltaSeconds: number): void {
    this.current?.update(deltaSeconds);
  }

  render(): void {
    if (this.current) {
      this.renderer.render(this.current.scene, this.current.camera);
    }
  }
}

/** Releases every geometry and material reachable from the scene graph. */
export function disposeSceneResources(scene: Scene): void {
  scene.traverse((object) => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) {
      return;
    }
    mesh.geometry.dispose();
    const materials: Material[] = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];
    for (const material of materials) {
      material.dispose();
    }
  });
}
