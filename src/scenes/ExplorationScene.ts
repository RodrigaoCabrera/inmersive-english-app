import {
  Box3,
  CapsuleGeometry,
  Color,
  Fog,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  Vector3,
} from 'three';
import type { EventBus } from '../core/EventBus';
import type { GameEvents } from '../core/events';
import { InputManager } from '../core/input/InputManager';
import { PLAYER } from '../config/player';
import type { Entity } from '../entities/Entity';
import type { EntityFactory } from '../entities/EntityFactory';
import { InteractionIndicator } from '../entities/InteractionIndicator';
import { InteractionSystem } from '../entities/InteractionSystem';
import { PlayerController } from '../entities/player/PlayerController';
import { ThirdPersonCamera } from '../entities/player/ThirdPersonCamera';
import { CharacterAnimator } from './assets/CharacterAnimator';
import { MODELS, MODEL_SCALE } from './assets/models';
import type { GameScene } from './SceneManager';
import { ZoneTour, type TourStop } from './tour/ZoneTour';
import { ZoneBuilder, type ZoneDescriptor } from './zones/ZoneBuilder';

/**
 * The explorable world: a zone built from its descriptor plus the player,
 * third-person camera and interaction detection.
 */
export class ExplorationScene implements GameScene {
  readonly scene = new Scene();
  readonly camera: PerspectiveCamera;

  private readonly player = createPlayerAvatar();
  private controller: PlayerController | null = null;
  private cameraRig: ThirdPersonCamera | null = null;
  private interactions: InteractionSystem | null = null;
  private playerAnimator: CharacterAnimator | null = null;
  private readonly npcAnimators: CharacterAnimator[] = [];
  private readonly indicators: { entity: Entity; indicator: InteractionIndicator }[] =
    [];
  private tour: ZoneTour | null = null;

  constructor(
    readonly id: string,
    private readonly zoneDescriptor: ZoneDescriptor,
    private readonly factory: EntityFactory,
    private readonly bus: EventBus<GameEvents>,
    aspectRatio: number,
    private readonly avatarUrl: string = MODELS.characters.player,
  ) {
    this.camera = new PerspectiveCamera(60, aspectRatio, 0.1, 200);
    this.scene.background = new Color(0x87b5d9);
    this.scene.fog = new Fog(0x87b5d9, 40, 120);
  }

  async load(): Promise<void> {
    const zone = await ZoneBuilder.fromDescriptor(
      this.zoneDescriptor,
      this.factory,
    ).build();

    this.scene.add(zone.root.object3d);
    this.player.position.copy(zone.spawn);
    // Face into the zone (-Z), so "forward" (W) heads toward the town, not
    // the wall behind the spawn. Tank controls drive along this facing.
    this.player.rotation.y = Math.PI;
    this.scene.add(this.player);
    await this.loadPlayerModel();

    const input = InputManager.getInstance();
    this.controller = new PlayerController(this.player, input, zone.colliders);
    this.cameraRig = new ThirdPersonCamera(this.camera, this.player);
    this.interactions = new InteractionSystem(
      this.player,
      zone.interactables,
      this.bus,
      input,
    );

    // Idle animation for every rigged NPC in the zone.
    for (const entity of zone.root.collectEntities()) {
      if (entity.kind === 'npc' && entity.object3d.animations.length > 0) {
        const animator = new CharacterAnimator(entity.object3d);
        animator.play(entity.idleClip);
        this.npcAnimators.push(animator);
      }
    }

    // Videogame affordance: ring + floating diamond over every interactable.
    // Fixed heights per kind: Box3 on rigged models inflates with bind pose.
    for (const entity of zone.interactables) {
      const height = entity.kind === 'npc' ? 2.1 : 2.8;
      const indicator = new InteractionIndicator(height);
      indicator.object3d.position.copy(entity.object3d.position);
      this.scene.add(indicator.object3d);
      this.indicators.push({ entity, indicator });
    }
  }

  update(deltaSeconds: number): void {
    if (this.tour && !this.tour.finished) {
      // Flyover owns the camera; the world keeps animating below.
      this.tour.update(deltaSeconds);
      for (const animator of this.npcAnimators) {
        animator.update(deltaSeconds);
      }
      for (const { indicator } of this.indicators) {
        indicator.update(deltaSeconds, false);
      }
      return;
    }
    this.controller?.update(deltaSeconds);
    this.cameraRig?.update(deltaSeconds);
    this.interactions?.update();

    this.playerAnimator?.play(this.controller?.isMoving ? 'walk' : 'idle');
    this.playerAnimator?.update(deltaSeconds);
    for (const animator of this.npcAnimators) {
      animator.update(deltaSeconds);
    }
    const target = this.interactions?.currentTarget ?? null;
    for (const { entity, indicator } of this.indicators) {
      indicator.update(deltaSeconds, entity === target);
    }
  }

  /** Entity the player could interact with right now (for the UI hint). */
  get interactionTarget(): string | null {
    return this.interactions?.currentTarget?.id ?? null;
  }

  /** First-visit flyover: the camera tours the stops, then control returns. */
  startTour(
    stops: readonly TourStop[],
    onStop: (stop: TourStop, index: number) => void,
    onDone: () => void,
  ): void {
    this.tour = new ZoneTour(this.camera, stops, onStop, () => {
      this.tour = null;
      onDone();
    });
  }

  skipTour(): void {
    this.tour?.skip();
  }

  /** Swaps the gray-box avatar for the real character model. */
  private async loadPlayerModel(): Promise<void> {
    const model = await this.factory.assets.load(this.avatarUrl);
    model.scale.setScalar(MODEL_SCALE.character);
    model.traverse((child) => {
      child.castShadow = true;
    });
    this.player.clear();
    this.player.add(model);
    if (model.animations.length > 0) {
      this.playerAnimator = new CharacterAnimator(model);
      this.playerAnimator.play('idle');
    }
  }

  /** Dev-only: world-space size of a named object (asset scale tuning). */
  measureObject(name: string): [number, number, number] | null {
    const object = this.scene.getObjectByName(name);
    if (!object) {
      return null;
    }
    const size = new Box3().setFromObject(object).getSize(new Vector3());
    return [size.x, size.y, size.z];
  }

  /** Dev-only introspection for debugging/E2E. */
  get debugInfo(): {
    player: [number, number, number];
    yaw: number;
    target: string | null;
  } {
    return {
      player: [
        this.player.position.x,
        this.player.position.y,
        this.player.position.z,
      ],
      yaw: this.player.rotation.y,
      target: this.interactionTarget,
    };
  }

  dispose(): void {
    // Disable (don't rebind): the next scene may have registered its own
    // interact command already.
    this.interactions?.dispose();
    this.controller = null;
    this.cameraRig = null;
    this.interactions = null;
  }

  handleResize(aspectRatio: number): void {
    this.camera.aspect = aspectRatio;
    this.camera.updateProjectionMatrix();
  }
}

function createPlayerAvatar(): Group {
  const avatar = new Group();
  avatar.name = 'player';
  const body = new Mesh(
    new CapsuleGeometry(PLAYER.radius, PLAYER.height - 2 * PLAYER.radius, 4, 12),
    new MeshStandardMaterial({ color: 0x3f7fd1 }),
  );
  body.position.y = PLAYER.height / 2;
  const head = new Mesh(
    new SphereGeometry(0.22, 16, 12),
    new MeshStandardMaterial({ color: 0xf2cf9a }),
  );
  head.position.y = PLAYER.height - 0.1;
  avatar.add(body, head);
  return avatar;
}
