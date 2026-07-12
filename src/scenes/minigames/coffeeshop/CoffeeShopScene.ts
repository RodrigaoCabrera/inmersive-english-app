import {
  AmbientLight,
  BoxGeometry,
  CapsuleGeometry,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  type Object3D,
} from 'three';
import type { MinigameRequest } from '../../../activities/ActivityFactory';
import type { Minigame, MinigameSummary } from '../../../activities/Minigame';
import type { EvaluationResult } from '../../../activities/evaluation/EvaluationStrategy';
import type { Scenario } from '../../../activities/situational/Scenario';
import { ScenarioFlow } from '../../../activities/situational/ScenarioFlow';
import type { SpeechRecognitionAdapter } from '../../../audio/SpeechRecognitionAdapter';
import type { TtsAdapter } from '../../../audio/TtsAdapter';
import { i18n } from '../../../ui/i18n/I18n';
import type { AssetLoader } from '../../assets/AssetLoader';
import { fitModelToSize } from '../../assets/fitModel';
import { MODELS } from '../../assets/models';

export interface CoffeeShopDeps {
  readonly tts: TtsAdapter;
  readonly recognition: SpeechRecognitionAdapter;
  /** When provided, the interior uses real furniture/character models. */
  readonly assets?: AssetLoader;
}

const FURNITURE = '/assets/models/furniture';
const FOOD = '/assets/models/food';

/**
 * Situational activity presentation: coffee shop interior plus a dialog
 * overlay driving the ScenarioFlow (tutorial → production → success).
 * Production accepts typed input always, and voice where supported.
 */
export class CoffeeShopScene implements Minigame {
  readonly id: string;
  readonly activityId: string;
  readonly scene = new Scene();
  readonly camera: PerspectiveCamera;

  private readonly scenario: Scenario;
  private readonly flow: ScenarioFlow;
  private overlay: HTMLDivElement | null = null;
  private finishedCallback: ((summary: MinigameSummary) => void) | null = null;

  constructor(
    private readonly request: MinigameRequest,
    private readonly deps: CoffeeShopDeps,
  ) {
    if (!request.scenario) {
      throw new Error('CoffeeShopScene requires a scenario in the request');
    }
    this.scenario = request.scenario;
    this.flow = new ScenarioFlow(this.scenario);
    this.id = `situational:${request.activityId}`;
    this.activityId = request.activityId;

    this.camera = new PerspectiveCamera(55, request.aspectRatio, 0.1, 50);
    this.camera.position.set(0, 1.9, 4.5);
    this.camera.lookAt(0, 1.35, -1.8);
    this.scene.background = new Color(0x2a2119);
  }

  onFinished(callback: (summary: MinigameSummary) => void): void {
    this.finishedCallback = callback;
  }

  async load(): Promise<void> {
    await this.buildInterior();
    this.overlay = document.createElement('div');
    this.overlay.id = 'coffeeshop-dialog';
    this.overlay.style.cssText = [
      'position: fixed',
      'bottom: 2rem',
      'left: 50%',
      'transform: translateX(-50%)',
      'width: min(40rem, 90vw)',
      'background: rgb(20 16 12 / 92%)',
      'color: #f5efe6',
      'border-radius: 12px',
      'padding: 1.2rem 1.5rem',
      'font-family: system-ui, sans-serif',
      'box-shadow: 0 8px 30px rgb(0 0 0 / 50%)',
    ].join(';');
    document.body.appendChild(this.overlay);
    this.renderPhase();
    return Promise.resolve();
  }

  update(): void {
    // Static scene: all interaction happens through the dialog overlay.
  }

  dispose(): void {
    this.overlay?.remove();
    this.overlay = null;
  }

  private renderPhase(): void {
    if (!this.overlay) {
      return;
    }
    this.overlay.replaceChildren();
    if (this.flow.phase === 'tutorial') {
      this.renderTutorial();
    } else if (this.flow.phase === 'production') {
      this.renderProduction();
    }
  }

  private renderTutorial(): void {
    const line = this.flow.currentTutorialLine;
    if (!line || !this.overlay) {
      return;
    }
    this.overlay.append(
      title(i18n.t('coffee.tutorialTitle', { npc: this.scenario.npcName })),
      bigText(`“${line.english}”`),
      smallText(line.explanation),
      buttonRow([
        button(i18n.t('coffee.listen'), () => this.deps.tts.speak(line.english)),
        button(i18n.t('coffee.continue'), () => {
          this.flow.advanceTutorial();
          this.renderPhase();
        }),
      ]),
    );
    this.deps.tts.speak(line.english);
  }

  private renderProduction(): void {
    if (!this.overlay) {
      return;
    }
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = i18n.t('coffee.placeholder');
    input.style.cssText =
      'width:100%;padding:0.6rem;border-radius:8px;border:none;font-size:1rem;margin:0.6rem 0;box-sizing:border-box';

    const feedbackNode = smallText(this.flow.lastFeedback ?? '');
    feedbackNode.style.color = '#ff9f8a';

    const submit = (): void => {
      if (input.value.trim().length === 0) {
        return;
      }
      const result = this.flow.submitAttempt(input.value);
      if (result.isCorrect) {
        this.renderSuccess(result);
      } else {
        if (result.feedback) {
          this.deps.tts.speak(result.feedback);
        }
        this.renderPhase();
      }
    };
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        submit();
      }
    });

    const controls = [button(i18n.t('coffee.send'), submit)];
    if (this.deps.recognition.isSupported) {
      const mic = button(i18n.t('coffee.speak'), () => {
        mic.disabled = true;
        mic.textContent = i18n.t('coffee.listening');
        this.deps.recognition
          .listen()
          .then((heard) => {
            input.value = heard.transcript;
            submit();
          })
          .catch(() => {
            feedbackNode.textContent = i18n.t('coffee.notHeard');
          })
          .finally(() => {
            mic.disabled = false;
            mic.textContent = i18n.t('coffee.speak');
          });
      });
      controls.push(mic);
    } else {
      feedbackNode.append(
        document.createElement('br'),
        i18n.t('coffee.noVoice'),
      );
    }

    this.overlay.append(
      title(i18n.t('coffee.counterTitle', { npc: this.scenario.npcName })),
      smallText(this.scenario.instruction),
      input,
      feedbackNode,
      buttonRow(controls),
    );
    input.focus();
  }

  private renderSuccess(result: EvaluationResult): void {
    if (!this.overlay) {
      return;
    }
    this.overlay.replaceChildren(
      title(`☕ ${this.scenario.npcName}`),
      bigText(`“${this.scenario.successReply}”`),
      smallText(i18n.t('coffee.wellDone')),
    );
    this.deps.tts.speak(this.scenario.successReply);

    void (async () => {
      await this.request.session.submit(this.scenario.itemId, result);
      const summary = await this.request.session.finish(this.activityId);
      setTimeout(() => this.finishedCallback?.(summary), 2500);
    })().catch((error: unknown) =>
      console.error('Failed to record scenario result', error),
    );
  }

  private async buildInterior(): Promise<void> {
    const ambient = new AmbientLight(0xffe6c4, 0.9);
    const lamp = new DirectionalLight(0xffd9a0, 1.6);
    lamp.position.set(2, 4, 3);
    this.scene.add(ambient, lamp);

    const floor = new Mesh(
      new PlaneGeometry(14, 14),
      new MeshStandardMaterial({ color: 0x6b4a32 }),
    );
    floor.rotation.x = -Math.PI / 2;

    const backWall = new Mesh(
      new BoxGeometry(14, 4, 0.3),
      new MeshStandardMaterial({ color: 0x8a6a4d }),
    );
    backWall.position.set(0, 2, -4);

    const sideWall = new Mesh(
      new BoxGeometry(0.3, 4, 14),
      new MeshStandardMaterial({ color: 0x7d5f44 }),
    );
    sideWall.position.set(-6, 2, 0);

    const counterTop = new Mesh(
      new BoxGeometry(5.2, 0.12, 1.15),
      new MeshStandardMaterial({ color: 0x2e2015 }),
    );
    counterTop.position.set(0, 1.12, -1.5);
    const counter = new Mesh(
      new BoxGeometry(5, 1.1, 1),
      new MeshStandardMaterial({ color: 0x4a3320 }),
    );
    counter.position.set(0, 0.55, -1.5);

    this.scene.add(floor, backWall, sideWall, counter, counterTop);

    if (!this.deps.assets) {
      this.scene.add(createBarista());
      return;
    }
    await this.decorate(this.deps.assets);
  }

  /** Real Kenney models: Sam behind the counter plus café furniture. */
  private async decorate(assets: AssetLoader): Promise<void> {
    const place = async (
      url: string,
      size: number,
      x: number,
      y: number,
      z: number,
      rotationY = 0,
    ): Promise<Object3D> => {
      const model = await assets.load(url);
      fitModelToSize(model, size);
      model.position.set(x, y, z);
      model.rotation.y = rotationY;
      this.scene.add(model);
      return model;
    };

    // Sam behind the counter. The rigged GLTF character renders reliably
    // out in the world but collapses in this static interior (skinned-mesh
    // quirk), so here she's a clean stylized figure that always shows —
    // head and shoulders clearing the bar, facing the customer.
    this.scene.add(createBarista());

    // Counter service: espresso corner and something to eat.
    await place(`${FOOD}/cup-coffee.glb`, 0.28, -0.7, 1.18, -1.45);
    await place(`${FOOD}/cup-tea.glb`, 0.26, -0.2, 1.18, -1.55);
    await place(`${FOOD}/sandwich.glb`, 0.45, 0.5, 1.18, -1.45);
    await place(`${FURNITURE}/lampRoundTable.glb`, 0.7, 2.1, 1.18, -1.55);

    // Back wall: fridge, window and a bookshelf feel.
    await place(`${FURNITURE}/kitchenFridge.glb`, 2, -3.2, 0, -3.6);
    await place(`${FURNITURE}/wallWindow.glb`, 3.2, 2.8, 0, -3.82);
    await place(`${FURNITURE}/books.glb`, 0.8, -1.8, 1.15, -1.6);

    // A guest table with chairs by the side wall, Sam's wheelchair parked
    // alongside (the rig she uses out in the world).
    await place(`${FURNITURE}/table.glb`, 1.6, -3.8, 0, 1.6);
    await place(`${FURNITURE}/chair.glb`, 1.1, -2.8, 0, 1.6, -Math.PI / 2);
    await place(MODELS.props.wheelchair, 1.4, -4.9, 0, 1.6, Math.PI / 3);
  }
}

/** Stylized barista behind the counter: body, apron, head and a cap. */
function createBarista(): Group {
  const barista = new Group();
  const body = new Mesh(
    new CapsuleGeometry(0.36, 0.95, 6, 16),
    new MeshStandardMaterial({ color: 0x8a5a3c }),
  );
  body.position.y = 0.85;
  // Apron front panel.
  const apron = new Mesh(
    new BoxGeometry(0.62, 0.85, 0.12),
    new MeshStandardMaterial({ color: 0x2f2016 }),
  );
  apron.position.set(0, 0.72, 0.32);
  const head = new Mesh(
    new SphereGeometry(0.27, 20, 16),
    new MeshStandardMaterial({ color: 0x6b4a34 }),
  );
  head.position.y = 1.7;
  // Little cap so she reads as staff, not a customer.
  const cap = new Mesh(
    new CapsuleGeometry(0.28, 0.06, 4, 16),
    new MeshStandardMaterial({ color: 0x8a2f2f }),
  );
  cap.position.y = 1.92;
  cap.scale.y = 0.6;
  barista.add(body, apron, head, cap);
  barista.position.set(0.6, 0, -2.4);
  barista.rotation.y = Math.PI / 16;
  barista.traverse((child) => {
    child.castShadow = true;
  });
  return barista;
}

function title(text: string): HTMLElement {
  const node = document.createElement('div');
  node.textContent = text;
  node.style.cssText = 'font-weight:700;font-size:1.05rem;opacity:0.85;margin-bottom:0.4rem';
  return node;
}

function bigText(text: string): HTMLElement {
  const node = document.createElement('div');
  node.textContent = text;
  node.style.cssText = 'font-size:1.5rem;font-weight:700;margin:0.4rem 0';
  return node;
}

function smallText(text: string): HTMLElement {
  const node = document.createElement('div');
  node.textContent = text;
  node.style.cssText = 'font-size:0.95rem;opacity:0.9;margin:0.3rem 0';
  return node;
}

function button(label: string, onClick: () => void): HTMLButtonElement {
  const node = document.createElement('button');
  node.textContent = label;
  node.style.cssText =
    'background:#c98a3d;border:none;color:#221709;font-weight:700;padding:0.55rem 1.1rem;border-radius:8px;cursor:pointer;font-size:0.95rem';
  node.addEventListener('click', onClick);
  return node;
}

function buttonRow(buttons: readonly HTMLElement[]): HTMLElement {
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:0.6rem;margin-top:0.6rem';
  row.append(...buttons);
  return row;
}
