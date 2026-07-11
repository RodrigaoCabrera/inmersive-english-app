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
} from 'three';
import type { MinigameRequest } from '../../../activities/ActivityFactory';
import type { Minigame, MinigameSummary } from '../../../activities/Minigame';
import type { EvaluationResult } from '../../../activities/evaluation/EvaluationStrategy';
import type { Scenario } from '../../../activities/situational/Scenario';
import { ScenarioFlow } from '../../../activities/situational/ScenarioFlow';
import type { SpeechRecognitionAdapter } from '../../../audio/SpeechRecognitionAdapter';
import type { TtsAdapter } from '../../../audio/TtsAdapter';
import { i18n } from '../../../ui/i18n/I18n';

export interface CoffeeShopDeps {
  readonly tts: TtsAdapter;
  readonly recognition: SpeechRecognitionAdapter;
}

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
    this.camera.position.set(0, 1.7, 4.5);
    this.camera.lookAt(0, 1.3, -1.5);
    this.scene.background = new Color(0x2a2119);
  }

  onFinished(callback: (summary: MinigameSummary) => void): void {
    this.finishedCallback = callback;
  }

  load(): Promise<void> {
    this.buildInterior();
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

  private buildInterior(): void {
    const ambient = new AmbientLight(0xffe6c4, 0.8);
    const lamp = new DirectionalLight(0xffd9a0, 1.3);
    lamp.position.set(2, 4, 3);
    this.scene.add(ambient, lamp);

    const floor = new Mesh(
      new PlaneGeometry(12, 12),
      new MeshStandardMaterial({ color: 0x6b4a32 }),
    );
    floor.rotation.x = -Math.PI / 2;

    const backWall = new Mesh(
      new BoxGeometry(12, 4, 0.3),
      new MeshStandardMaterial({ color: 0x8a6a4d }),
    );
    backWall.position.set(0, 2, -4);

    const counter = new Mesh(
      new BoxGeometry(5, 1.1, 1),
      new MeshStandardMaterial({ color: 0x4a3320 }),
    );
    counter.position.set(0, 0.55, -1.5);

    const machine = new Mesh(
      new BoxGeometry(0.8, 0.7, 0.6),
      new MeshStandardMaterial({ color: 0x777f8c }),
    );
    machine.position.set(1.6, 1.45, -1.5);

    this.scene.add(floor, backWall, counter, machine, createBarista());
  }
}

function createBarista(): Group {
  const barista = new Group();
  const body = new Mesh(
    new CapsuleGeometry(0.35, 0.9, 4, 12),
    new MeshStandardMaterial({ color: 0x5a7d4a }),
  );
  body.position.y = 0.8;
  const head = new Mesh(
    new SphereGeometry(0.25, 16, 12),
    new MeshStandardMaterial({ color: 0xf2cf9a }),
  );
  head.position.y = 1.65;
  barista.add(body, head);
  barista.position.set(0, 0, -2.6);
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
