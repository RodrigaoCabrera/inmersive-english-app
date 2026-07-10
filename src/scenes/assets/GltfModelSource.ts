import type { Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { ModelSource } from './AssetLoader';

/** Production model source: loads GLTF/GLB files (Kenney/Quaternius packs). */
export class GltfModelSource implements ModelSource {
  private readonly loader = new GLTFLoader();

  async loadModel(url: string): Promise<Object3D> {
    const gltf = await this.loader.loadAsync(url);
    return gltf.scene;
  }
}
