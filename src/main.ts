import { WebGLRenderer } from 'three';
import { ActivityFactory } from './activities/ActivityFactory';
import { ActivitySession } from './activities/ActivitySession';
import { buildChoiceExercises } from './activities/exerciseBuilder';
import type { MinigameSummary } from './activities/Minigame';
import { BALANCE } from './config/balance';
import { EventBus } from './core/EventBus';
import type { GameEvents } from './core/events';
import { GameEngine } from './core/GameEngine';
import { InputManager } from './core/input/InputManager';
import { RafScheduler } from './core/RafScheduler';
import { DEMO_ITEMS, DEMO_UNIT } from './content/demoItems';
import { EntityFactory } from './entities/EntityFactory';
import { SessionPlanner } from './learning/SessionPlanner';
import { Sm2Strategy } from './learning/srs/Sm2Strategy';
import { createIndexedDbRepositories } from './persistence/indexeddb/IndexedDbRepositories';
import { AssetLoader } from './scenes/assets/AssetLoader';
import { GltfModelSource } from './scenes/assets/GltfModelSource';
import { ExplorationScene } from './scenes/ExplorationScene';
import { RunnerScene } from './scenes/minigames/runner/RunnerScene';
import { SceneManager } from './scenes/SceneManager';
import { DEMO_ZONE } from './scenes/zones/demoZone';

/** Maps world entity ids to the activity they launch. */
const ACTIVITY_BY_SOURCE: Record<string, { kind: string; id: string }> = {
  'runner-coach': { kind: 'runner', id: 'vocabulary-runner' },
};

async function bootstrap(): Promise<void> {
  const container = document.getElementById('app');
  const hint = document.getElementById('hint');
  if (!container || !hint) {
    throw new Error('Missing #app or #hint element');
  }

  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);
  const aspectRatio = (): number =>
    container.clientWidth / container.clientHeight;

  const repositories = await createIndexedDbRepositories();
  const bus = new EventBus<GameEvents>();
  const entityFactory = new EntityFactory(
    new AssetLoader(new GltfModelSource()),
  );
  const sceneManager = new SceneManager(renderer);

  const activityFactory = new ActivityFactory();
  activityFactory.register('runner', (request) => new RunnerScene(request));

  let currentExploration: ExplorationScene | null = null;

  async function enterExploration(): Promise<ExplorationScene> {
    const exploration = new ExplorationScene(
      'exploration',
      DEMO_ZONE,
      entityFactory,
      bus,
      aspectRatio(),
    );
    await sceneManager.switchTo(exploration);
    currentExploration = exploration;
    return exploration;
  }

  async function launchActivity(sourceId: string): Promise<void> {
    const activity = ACTIVITY_BY_SOURCE[sourceId];
    if (!activity || !hint) {
      return;
    }

    const states = await repositories.srs.loadAll();
    const plan = new SessionPlanner(DEMO_UNIT).plan(
      states,
      Date.now(),
      BALANCE.session,
    );
    const targets = [...plan.review, ...plan.fresh].slice(0, 10);
    if (targets.length === 0) {
      hint.textContent = '¡Todo repasado por hoy! Volvé mañana.';
      return;
    }

    const session = new ActivitySession({
      scheduler: new Sm2Strategy(),
      srs: repositories.srs,
      progress: repositories.progress,
      bus,
      now: Date.now,
    });
    const minigame = activityFactory.create(activity.kind, {
      activityId: activity.id,
      exercises: buildChoiceExercises(targets, DEMO_ITEMS),
      session,
      aspectRatio: aspectRatio(),
    });
    minigame.onFinished((summary: MinigameSummary) => {
      void enterExploration().then(() => {
        hint.textContent = `Actividad completada: ${summary.correct}/${summary.total} · +${summary.xpEarned} XP`;
        activityMessageUntil = performance.now() + 4000;
      });
    });

    currentExploration = null;
    hint.textContent = '';
    await sceneManager.switchTo(minigame);
  }

  bus.on('activity:requested', ({ sourceId }) => {
    launchActivity(sourceId).catch((error: unknown) =>
      console.error('Failed to launch activity', error),
    );
  });

  await enterExploration();
  InputManager.getInstance().attach(window);

  const engine = GameEngine.initialize(new RafScheduler());
  engine.addUpdatable(sceneManager);
  engine.addRenderable(sceneManager);

  // Minimal interaction feedback until the real HUD lands in Phase 7.
  let activityMessageUntil = 0;
  engine.addUpdatable({
    update: () => {
      if (!currentExploration || performance.now() < activityMessageUntil) {
        return;
      }
      const target = currentExploration.interactionTarget;
      hint.textContent = target
        ? `Presiona E para interactuar (${target})`
        : '';
    },
  });

  window.addEventListener('resize', () => {
    renderer.setSize(container.clientWidth, container.clientHeight);
    currentExploration?.handleResize(aspectRatio());
  });

  engine.start();
}

bootstrap().catch((error: unknown) => {
  console.error('Failed to start the game', error);
});
