import { Box3, Vector3, type Object3D } from 'three';

/**
 * Normalizes a model so its largest dimension equals `targetSize` and its
 * feet rest on y=0. Lets minigames mix models from packs with wildly
 * different native units without per-model tuning.
 */
export function fitModelToSize(model: Object3D, targetSize: number): void {
  const box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3());
  const largest = Math.max(size.x, size.y, size.z);
  if (largest > 0) {
    model.scale.multiplyScalar(targetSize / largest);
  }
  const grounded = new Box3().setFromObject(model);
  model.position.y -= grounded.min.y;
}
