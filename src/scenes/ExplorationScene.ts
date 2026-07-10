import {
  CapsuleGeometry,
  Color,
  Fog,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
} from 'three';
import type { EventBus } from '../core/EventBus';
import type { GameEvents } from '../core/events';
import { InputManager } from '../core/input/InputManager';
import { PLAYER } from '../config/player';
import type { EntityFactory } from '../entities/EntityFactory';
import { InteractionSystem } from '../entities/InteractionSystem';
import { PlayerController } from '../entities/player/PlayerController';
import { ThirdPersonCamera } from '../entities/player/ThirdPersonCamera';
import type { GameScene } from './SceneManager';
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

  constructor(
    readonly id: string,
    private readonly zoneDescriptor: ZoneDescriptor,
    private readonly factory: EntityFactory,
    private readonly bus: EventBus<GameEvents>,
    aspectRatio: number,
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
    this.scene.add(this.player);

    const input = InputManager.getInstance();
    this.controller = new PlayerController(this.player, input, zone.colliders);
    this.cameraRig = new ThirdPersonCamera(this.camera, this.player);
    this.interactions = new InteractionSystem(
      this.player,
      zone.interactables,
      this.bus,
      input,
    );
  }

  update(deltaSeconds: number): void {
    this.controller?.update(deltaSeconds);
    this.cameraRig?.update(deltaSeconds);
    this.interactions?.update();
  }

  /** Entity the player could interact with right now (for the UI hint). */
  get interactionTarget(): string | null {
    return this.interactions?.currentTarget?.id ?? null;
  }

  /** Dev-only introspection for debugging/E2E. */
  get debugInfo(): { player: [number, number, number]; target: string | null } {
    return {
      player: [
        this.player.position.x,
        this.player.position.y,
        this.player.position.z,
      ],
      target: this.interactionTarget,
    };
  }

  dispose(): void {
    // Drop the stale interact binding so a disposed scene can't emit events.
    InputManager.getInstance().setCommand('interact', { execute: () => {} });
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
