import { describe, expect, it } from 'vitest';
import type { Mesh, MeshBasicMaterial } from 'three';
import { InteractionIndicator } from '../../src/entities/InteractionIndicator';

function materials(indicator: InteractionIndicator): MeshBasicMaterial[] {
  return indicator.object3d.children.map(
    (child) => (child as Mesh).material as MeshBasicMaterial,
  );
}

describe('InteractionIndicator', () => {
  it('places the marker above the entity height', () => {
    const indicator = new InteractionIndicator(4);
    const diamond = indicator.object3d.children[1]!;
    expect(diamond.position.y).toBeGreaterThan(4);
  });

  it('brightens when active and dims when idle', () => {
    const indicator = new InteractionIndicator(2);
    indicator.update(0.016, true);
    const [ring] = materials(indicator);
    const activeOpacity = ring!.opacity;

    // Long idle step: opacity falls back into the pulsing idle band.
    indicator.update(0.5, false);
    expect(activeOpacity).toBeCloseTo(0.95);
    expect(ring!.opacity).toBeLessThan(activeOpacity);
  });

  it('shifts color toward the active tone while targeted', () => {
    const indicator = new InteractionIndicator(2);
    const [ring] = materials(indicator);
    const idleRed = ring!.color.r;
    for (let i = 0; i < 30; i++) {
      indicator.update(0.05, true);
    }
    // Active tone (#ffb85c) has a much higher red channel than idle blue.
    expect(ring!.color.r).toBeGreaterThan(idleRed);
  });
});
