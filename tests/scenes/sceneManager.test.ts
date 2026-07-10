import {
  BoxGeometry,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
} from 'three';
import { describe, expect, it, vi } from 'vitest';
import type { GameScene } from '../../src/scenes/SceneManager';
import { SceneManager } from '../../src/scenes/SceneManager';

function makeScene(id: string): GameScene & {
  loadSpy: ReturnType<typeof vi.fn>;
  disposeSpy: ReturnType<typeof vi.fn>;
  mesh: Mesh;
} {
  const scene = new Scene();
  const mesh = new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial());
  scene.add(mesh);
  const loadSpy = vi.fn().mockResolvedValue(undefined);
  const disposeSpy = vi.fn();
  return {
    id,
    scene,
    camera: new PerspectiveCamera(),
    load: loadSpy,
    update: vi.fn(),
    dispose: disposeSpy,
    loadSpy,
    disposeSpy,
    mesh,
  };
}

describe('SceneManager', () => {
  it('loads the next scene before making it current', async () => {
    const manager = new SceneManager({ render: vi.fn() });
    const scene = makeScene('a');

    await manager.switchTo(scene);

    expect(scene.loadSpy).toHaveBeenCalledOnce();
    expect(manager.currentScene).toBe(scene);
  });

  it('disposes the previous scene and its GPU resources on switch', async () => {
    const manager = new SceneManager({ render: vi.fn() });
    const first = makeScene('a');
    const second = makeScene('b');
    const geometryDispose = vi.spyOn(first.mesh.geometry, 'dispose');
    const materialDispose = vi.spyOn(
      first.mesh.material as MeshStandardMaterial,
      'dispose',
    );

    await manager.switchTo(first);
    await manager.switchTo(second);

    expect(first.disposeSpy).toHaveBeenCalledOnce();
    expect(geometryDispose).toHaveBeenCalledOnce();
    expect(materialDispose).toHaveBeenCalledOnce();
    expect(manager.currentScene).toBe(second);
  });

  it('forwards update to the current scene only', async () => {
    const manager = new SceneManager({ render: vi.fn() });
    const scene = makeScene('a');

    manager.update(0.016); // no scene yet: no crash
    await manager.switchTo(scene);
    manager.update(0.016);

    expect(scene.update).toHaveBeenCalledWith(0.016);
  });

  it('renders the current scene with its camera', async () => {
    const render = vi.fn();
    const manager = new SceneManager({ render });
    const scene = makeScene('a');

    manager.render(); // no scene yet: no crash
    await manager.switchTo(scene);
    manager.render();

    expect(render).toHaveBeenCalledExactlyOnceWith(scene.scene, scene.camera);
  });
});
