import { Group, Mesh } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AssetLoader } from '../../src/scenes/assets/AssetLoader';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AssetLoader', () => {
  it('loads a model once and serves clones from cache', async () => {
    const template = new Group();
    template.name = 'tree';
    const loadModel = vi.fn().mockResolvedValue(template);
    const loader = new AssetLoader({ loadModel });

    const first = await loader.load('/assets/tree.glb');
    const second = await loader.load('/assets/tree.glb');

    expect(loadModel).toHaveBeenCalledTimes(1);
    expect(first.name).toBe('tree');
    // Clones: callers can move/scale their copy without affecting others.
    expect(first).not.toBe(template);
    expect(second).not.toBe(first);
  });

  it('caches per URL', async () => {
    const loadModel = vi.fn().mockResolvedValue(new Group());
    const loader = new AssetLoader({ loadModel });

    await loader.load('/assets/a.glb');
    await loader.load('/assets/b.glb');

    expect(loadModel).toHaveBeenCalledTimes(2);
  });

  it('falls back to a placeholder box on load failure, with a warning', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const loadModel = vi.fn().mockRejectedValue(new Error('404'));
    const loader = new AssetLoader({ loadModel });

    const model = await loader.load('/assets/missing.glb');

    expect(model.name).toBe('placeholder');
    expect((model as Mesh).isMesh).toBe(true);
    expect(warn).toHaveBeenCalledOnce();
    // The failure is cached too: no retry storm on every spawn.
    await loader.load('/assets/missing.glb');
    expect(loadModel).toHaveBeenCalledTimes(1);
  });
});
