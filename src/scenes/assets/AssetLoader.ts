import {
  BoxGeometry,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
} from 'three';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';

/** Abstraction over the actual model format/loader (GLTF in production). */
export interface ModelSource {
  loadModel(url: string): Promise<Object3D>;
}

/**
 * Caches model loads by URL and hands each caller an independent clone.
 * A failed load logs a warning and yields a magenta placeholder box, so a
 * missing or broken asset can never crash the game.
 */
export class AssetLoader {
  private readonly cache = new Map<string, Promise<Object3D>>();

  constructor(private readonly source: ModelSource) {}

  async load(url: string): Promise<Object3D> {
    let pending = this.cache.get(url);
    if (!pending) {
      pending = this.source.loadModel(url).catch((error: unknown) => {
        console.warn(`Asset "${url}" failed to load; using placeholder`, error);
        return createPlaceholderModel();
      });
      this.cache.set(url, pending);
    }
    const template = await pending;
    // SkeletonUtils keeps skinned meshes (rigged characters) intact.
    const copy = cloneSkeleton(template);
    copy.animations = template.animations;
    return copy;
  }
}

/** Deliberately ugly so missing assets are obvious during development. */
export function createPlaceholderModel(): Object3D {
  const mesh = new Mesh(
    new BoxGeometry(1, 1, 1),
    new MeshStandardMaterial({ color: 0xff00ff }),
  );
  mesh.name = 'placeholder';
  return mesh;
}
