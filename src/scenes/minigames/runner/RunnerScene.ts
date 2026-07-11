import {
  BoxGeometry,
  Color,
  DirectionalLight,
  AmbientLight,
  Fog,
  Group,
  Mesh,
  MeshStandardMaterial,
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
import { MODELS, MODEL_SCALE } from '../../assets/models';
import { createTextSprite } from './TextSprite';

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
  private readonly gateMeshes = new Map<RunnerGate, Mesh>();
  private hud: HTMLDivElement | null = null;
  private feedbackUntil = 0;
  private feedbackText = '';
  private score = 0;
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
      const mesh = createGateMesh(gate);
      this.gateMeshes.set(gate, mesh);
      this.scene.add(mesh);
    }
    this.scene.add(createFinishLine(this.logic.finishZ));

    this.logic.onOutcome((outcome) => this.handleOutcome(outcome));
    this.logic.onFinished(() => void this.handleFinished());

    this.hud = createHud();
    document.body.appendChild(this.hud);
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
    } else {
      this.feedbackText = outcome.evaluation.feedback ?? '';
      this.feedbackUntil = performance.now() + 2500;
    }
    this.paintWaveResult(outcome);
  }

  private paintWaveResult(outcome: WaveOutcome): void {
    for (const [gate, mesh] of this.gateMeshes) {
      if (gate.waveIndex !== this.logic.results.length - 1) {
        continue;
      }
      const material = mesh.material as MeshStandardMaterial;
      if (gate.option.id === outcome.exercise.correctOptionId) {
        material.color.set(0x35c46a); // always reveal the correct one
      } else if (gate.option.id === outcome.chosenOptionId) {
        material.color.set(0xd6453d); // chosen and wrong
      }
    }
  }

  private async handleFinished(): Promise<void> {
    const summary = await this.request.session.finish(this.activityId);
    if (this.hud) {
      this.hud.textContent = i18n.t('runner.finish', {
        correct: summary.correct,
        total: summary.total,
        xp: summary.xpEarned,
      });
    }
    setTimeout(() => this.finishedCallback?.(summary), 2000);
  }

  private updateHud(): void {
    if (!this.hud || this.logic.finished) {
      return;
    }
    if (performance.now() < this.feedbackUntil) {
      this.hud.textContent = this.feedbackText;
      return;
    }
    const prompt = this.logic.currentExercise?.prompt ?? '';
    if (!prompt) {
      this.hud.textContent = '';
      return;
    }
    this.hud.textContent = this.options.listening
      ? i18n.t('runner.listening', { score: this.score })
      : i18n.t('runner.prompt', {
          prompt: prompt.toUpperCase(),
          score: this.score,
        });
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

function createGateMesh(gate: RunnerGate): Mesh {
  const mesh = new Mesh(
    new BoxGeometry(1.6, 1.6, 0.6),
    new MeshStandardMaterial({ color: 0x4f9dff }),
  );
  mesh.position.set(gate.x, 0.8, gate.z);
  const label = createTextSprite(gate.option.label);
  label.position.y = 1.6;
  mesh.add(label);
  return mesh;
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

function createHud(): HTMLDivElement {
  const hud = document.createElement('div');
  hud.id = 'runner-hud';
  hud.style.cssText = [
    'position: fixed',
    'top: 2rem',
    'left: 50%',
    'transform: translateX(-50%)',
    'color: #fff',
    'font-family: system-ui, sans-serif',
    'font-size: 1.6rem',
    'font-weight: 700',
    'text-shadow: 0 2px 6px rgb(0 0 0 / 80%)',
    'pointer-events: none',
  ].join(';');
  return hud;
}
