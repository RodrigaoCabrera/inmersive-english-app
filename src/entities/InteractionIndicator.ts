import {
  AdditiveBlending,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  OctahedronGeometry,
  RingGeometry,
} from 'three';

const IDLE_COLOR = new Color('#4f9dff');
const ACTIVE_COLOR = new Color('#ffb85c');

/**
 * Videogame-style affordance for interactable entities: a glowing ring on
 * the ground plus a slowly spinning, bobbing diamond above the entity.
 * Brightens and grows while the entity is the current interaction target,
 * so "you can press E here" is readable at a glance.
 */
export class InteractionIndicator {
  readonly object3d = new Group();

  private readonly ring: Mesh<RingGeometry, MeshBasicMaterial>;
  private readonly diamond: Mesh<OctahedronGeometry, MeshBasicMaterial>;
  private readonly diamondBaseY: number;
  private elapsed = Math.random() * Math.PI * 2; // desync multiple indicators

  constructor(markerHeight: number, ringRadius = 1.1) {
    this.ring = new Mesh(
      new RingGeometry(ringRadius * 0.72, ringRadius, 40),
      new MeshBasicMaterial({
        color: IDLE_COLOR.clone(),
        transparent: true,
        opacity: 0.55,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.05;

    this.diamond = new Mesh(
      new OctahedronGeometry(0.18),
      new MeshBasicMaterial({
        color: IDLE_COLOR.clone(),
        transparent: true,
        opacity: 0.9,
      }),
    );
    this.diamondBaseY = markerHeight + 0.45;
    this.diamond.position.y = this.diamondBaseY;
    this.diamond.scale.y = 1.6;

    this.object3d.add(this.ring, this.diamond);
  }

  update(deltaSeconds: number, active: boolean): void {
    this.elapsed += deltaSeconds;

    this.diamond.rotation.y += deltaSeconds * (active ? 4 : 1.5);
    this.diamond.position.y =
      this.diamondBaseY + Math.sin(this.elapsed * 2.4) * 0.12;

    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3);
    const ringScale = active ? 1.25 : 1 + pulse * 0.08;
    this.ring.scale.setScalar(ringScale);
    this.ring.material.opacity = active ? 0.95 : 0.35 + pulse * 0.25;

    const target = active ? ACTIVE_COLOR : IDLE_COLOR;
    this.ring.material.color.lerp(target, Math.min(1, deltaSeconds * 8));
    this.diamond.material.color.lerp(target, Math.min(1, deltaSeconds * 8));
  }
}
