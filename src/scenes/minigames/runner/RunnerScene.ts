import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  AmbientLight,
  Fog,
  Group,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
} from 'three';
import type { MinigameRequest } from '../../../activities/ActivityFactory';
import type { Minigame, MinigameSummary } from '../../../activities/Minigame';
import {
  RunnerLogic,
  type RunnerGate,
  type WaveOutcome,
} from '../../../activities/runner/RunnerLogic';
import type { TtsAdapter } from '../../../audio/TtsAdapter';
import { InputManager } from '../../../core/input/InputManager';
import { i18n } from '../../../ui/i18n/I18n';
import type { AssetLoader } from '../../assets/AssetLoader';
import { CharacterAnimator } from '../../assets/CharacterAnimator';
import { fitModelToSize } from '../../assets/fitModel';
import { MODELS, MODEL_SCALE } from '../../assets/models';
import { ModelSnapshot } from './ModelSnapshot';
import { RunnerHud } from './RunnerHud';
import { createTextSprite } from './TextSprite';

/** Everything rendered for one gate; `base` gives result feedback. */
interface GateVisual {
  readonly group: Group;
  readonly base: MeshStandardMaterial;
  /** Model to slowly spin for readability (null for labeled boxes). */
  readonly spin: Object3D | null;
}

const ROAD_HALF_WIDTH = 5;

/** Listening mode: the prompt is spoken (TTS) instead of shown. */
export interface RunnerSceneOptions {
  readonly listening?: boolean;
  readonly tts?: TtsAdapter;
  /** When provided, the car uses a real vehicle model. */
  readonly assets?: AssetLoader;
}

/**
 * 3D presentation of the Vocabulary Runner: the car auto-drives, the
 * player steers with left/right, and each wave shows three labeled
 * objects in a staircase. All rules live in RunnerLogic.
 */
export class RunnerScene implements Minigame {
  readonly id: string;
  readonly activityId: string;
  readonly scene = new Scene();
  readonly camera: PerspectiveCamera;

  private readonly logic: RunnerLogic;
  private readonly car = createCar();
  private readonly gateVisuals = new Map<RunnerGate, GateVisual>();
  private readonly gateAnimators: CharacterAnimator[] = [];
  private readonly snapshots = new ModelSnapshot();
  private hud: RunnerHud | null = null;
  private score = 0;
  /** While in the future, the HUD keeps showing the last reveal. */
  private revealUntil = 0;
  private lastPromptItemId: string | null = null;
  private lastSpokenItemId: string | null = null;
  private finishedCallback: ((summary: MinigameSummary) => void) | null = null;

  constructor(
    private readonly request: MinigameRequest,
    private readonly options: RunnerSceneOptions = {},
  ) {
    this.id = `runner:${request.activityId}`;
    this.activityId = request.activityId;
    this.camera = new PerspectiveCamera(65, request.aspectRatio, 0.1, 300);
    this.scene.background = new Color(0x1c2540);
    this.scene.fog = new Fog(0x1c2540, 50, 160);
    this.logic = new RunnerLogic(request.exercises);
  }

  onFinished(callback: (summary: MinigameSummary) => void): void {
    this.finishedCallback = callback;
  }

  async load(): Promise<void> {
    const ambient = new AmbientLight(0xffffff, 0.7);
    const sun = new DirectionalLight(0xffffff, 1.4);
    sun.position.set(6, 15, 5);
    this.scene.add(ambient, sun);

    this.scene.add(createRoad(this.logic.finishZ));
    this.scene.add(this.car);
    if (this.options.assets) {
      const model = await this.options.assets.load(MODELS.vehicles.sedan);
      model.scale.setScalar(MODEL_SCALE.vehicle);
      model.rotation.y = Math.PI; // face the driving direction (-Z)
      this.car.clear();
      this.car.add(model);
    }

    for (const gate of this.logic.gates) {
      const visual = await this.createGateVisual(gate);
      this.gateVisuals.set(gate, visual);
      this.scene.add(visual.group);
    }
    this.scene.add(createFinishLine(this.logic.finishZ));

    this.logic.onOutcome((outcome) => this.handleOutcome(outcome));
    this.logic.onFinished(() => void this.handleFinished());

    this.hud = new RunnerHud();
    document.body.appendChild(this.hud.root);
    return Promise.resolve();
  }

  update(deltaSeconds: number): void {
    const input = InputManager.getInstance();
    const steer =
      (input.isActive('moveRight') ? 1 : 0) -
      (input.isActive('moveLeft') ? 1 : 0);
    this.logic.update(deltaSeconds, steer);

    this.car.position.set(this.logic.carX, 0, this.logic.carZ);
    this.camera.position.set(
      this.logic.carX * 0.6,
      5.5,
      this.logic.carZ + 10,
    );
    this.camera.lookAt(this.logic.carX * 0.8, 1, this.logic.carZ - 8);

    // Slow spin makes 3D objects readable while approaching them.
    for (const visual of this.gateVisuals.values()) {
      if (visual.spin) {
        visual.spin.rotation.y += deltaSeconds * 0.9;
      }
    }
    for (const animator of this.gateAnimators) {
      animator.update(deltaSeconds);
    }

    this.speakCurrentPrompt();
    this.updateHud();
  }

  /** In listening mode, pronounce each wave's prompt as it becomes current. */
  private speakCurrentPrompt(): void {
    if (!this.options.listening || !this.options.tts?.isSupported) {
      return;
    }
    const exercise = this.logic.currentExercise;
    if (exercise && exercise.itemId !== this.lastSpokenItemId) {
      this.lastSpokenItemId = exercise.itemId;
      this.options.tts.speak(exercise.prompt);
    }
  }

  dispose(): void {
    this.hud?.remove();
    this.hud = null;
    this.snapshots.dispose();
  }

  private handleOutcome(outcome: WaveOutcome): void {
    // Persist the answer through the session (SRS + XP + events).
    void this.request.session
      .submit(outcome.exercise.itemId, outcome.evaluation)
      .catch((error: unknown) =>
        console.error('Failed to record answer', error),
      );

    if (outcome.evaluation.isCorrect) {
      this.score += 1;
    }
    this.paintWaveResult(outcome);
    void this.revealCorrectObject(outcome);
  }

  /** HUD reveal: the correct object's image, framed green/red by result. */
  private async revealCorrectObject(outcome: WaveOutcome): Promise<void> {
    const exercise = outcome.exercise;
    const correct = exercise.options.find(
      (option) => option.id === exercise.correctOptionId,
    );
    if (!correct || !this.hud) {
      return;
    }
    let image: string | null = null;
    if (correct.assetUrl && this.options.assets) {
      const model = await this.options.assets.load(correct.assetUrl);
      image = this.snapshots.snapshot(model);
    }
    // Hold the reveal before the next word replaces it (updateHud waits).
    this.revealUntil = performance.now() + 2500;
    this.hud.reveal(image, correct.label, outcome.evaluation.isCorrect);
  }

  /** Builds a gate: the real 3D object when available, a labeled box
   * otherwise. The base disc has its own material for result feedback
   * (model materials are shared between clones and must not be tinted). */
  private async createGateVisual(gate: RunnerGate): Promise<GateVisual> {
    const group = new Group();
    group.position.set(gate.x, 0, gate.z);

    const base = new MeshStandardMaterial({ color: 0x55627a });
    const disc = new Mesh(new CylinderGeometry(1.15, 1.15, 0.08, 24), base);
    disc.position.y = 0.04;
    group.add(disc);

    let spin: Object3D | null = null;
    if (gate.option.assetUrl && this.options.assets) {
      const model = await this.options.assets.load(gate.option.assetUrl);
      fitModelToSize(model, gate.option.assetSize ?? 1.7);
      model.position.y += 0.08; // rest on the disc
      group.add(model);
      spin = model;
      if (model.animations.length > 0) {
        const animator = new CharacterAnimator(model);
        animator.play('idle');
        this.gateAnimators.push(animator);
      }
    } else {
      const box = new Mesh(
        new BoxGeometry(1.6, 1.6, 0.6),
        new MeshStandardMaterial({ color: 0x4f9dff }),
      );
      box.position.y = 0.88;
      const label = createTextSprite(gate.option.label);
      label.position.y = 1.6;
      box.add(label);
      group.add(box);
    }
    return { group, base, spin };
  }

  private paintWaveResult(outcome: WaveOutcome): void {
    for (const [gate, visual] of this.gateVisuals) {
      if (gate.waveIndex !== this.logic.results.length - 1) {
        continue;
      }
      if (gate.option.id === outcome.exercise.correctOptionId) {
        visual.base.color.set(0x35c46a); // always reveal the correct one
      } else if (gate.option.id === outcome.chosenOptionId) {
        visual.base.color.set(0xd6453d); // chosen and wrong
      }
    }
  }

  private async handleFinished(): Promise<void> {
    const summary = await this.request.session.finish(this.activityId);
    this.hud?.showMessage(
      i18n.t('runner.finish', {
        correct: summary.correct,
        total: summary.total,
        xp: summary.xpEarned,
      }),
    );
    setTimeout(() => this.finishedCallback?.(summary), 2000);
  }

  private updateHud(): void {
    if (!this.hud || this.logic.finished) {
      return;
    }
    this.hud.setScore(i18n.t('runner.score', { score: this.score }));

    const exercise = this.logic.currentExercise;
    if (
      !exercise ||
      exercise.itemId === this.lastPromptItemId ||
      performance.now() < this.revealUntil
    ) {
      return;
    }
    // New wave became current: show its word, hide the object again.
    this.lastPromptItemId = exercise.itemId;
    this.hud.setPrompt(
      this.options.listening ? i18n.t('runner.listening') : exercise.prompt,
    );
    this.hud.conceal();
    this.hud.showMessage('');
  }
}

function createCar(): Group {
  const car = new Group();
  car.name = 'car';
  const body = new Mesh(
    new BoxGeometry(1.4, 0.5, 2.6),
    new MeshStandardMaterial({ color: 0xd8452e }),
  );
  body.position.y = 0.45;
  const cabin = new Mesh(
    new BoxGeometry(1.1, 0.45, 1.2),
    new MeshStandardMaterial({ color: 0xf0e8dd }),
  );
  cabin.position.set(0, 0.85, 0.1);
  car.add(body, cabin);
  return car;
}

function createRoad(finishZ: number): Mesh {
  const length = Math.abs(finishZ) + 40;
  const road = new Mesh(
    new PlaneGeometry(ROAD_HALF_WIDTH * 2, length),
    new MeshStandardMaterial({ color: 0x3a3f4a }),
  );
  road.rotation.x = -Math.PI / 2;
  road.position.z = -length / 2 + 15;
  return road;
}

function createFinishLine(finishZ: number): Mesh {
  const line = new Mesh(
    new PlaneGeometry(ROAD_HALF_WIDTH * 2, 1.5),
    new MeshStandardMaterial({ color: 0xf5f5f5 }),
  );
  line.rotation.x = -Math.PI / 2;
  line.position.set(0, 0.01, finishZ);
  return line;
}

