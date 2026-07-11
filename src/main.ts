import { WebGLRenderer } from 'three';
import { ActivityFactory } from './activities/ActivityFactory';
import { ActivitySession } from './activities/ActivitySession';
import { buildChoiceExercises } from './activities/exerciseBuilder';
import type { MinigameSummary } from './activities/Minigame';
import { SpeechRecognitionAdapter } from './audio/SpeechRecognitionAdapter';
import { TtsAdapter } from './audio/TtsAdapter';
import { BALANCE } from './config/balance';
import { EventBus } from './core/EventBus';
import type { GameEvents } from './core/events';
import { GameEngine } from './core/GameEngine';
import { InputManager } from './core/input/InputManager';
import { RafScheduler } from './core/RafScheduler';
import { GameStateMachine } from './core/states/GameStateMachine';
import { COFFEE_SHOP_SCENARIO } from './content/coffeeShopScenario';
import { DEMO_ITEMS, DEMO_UNIT } from './content/demoItems';
import { EntityFactory } from './entities/EntityFactory';
import { SessionPlanner } from './learning/SessionPlanner';
import { Sm2Strategy } from './learning/srs/Sm2Strategy';
import { createIndexedDbRepositories } from './persistence/indexeddb/IndexedDbRepositories';
import { AssetLoader } from './scenes/assets/AssetLoader';
import { GltfModelSource } from './scenes/assets/GltfModelSource';
import { ExplorationScene } from './scenes/ExplorationScene';
import { CoffeeShopScene } from './scenes/minigames/coffeeshop/CoffeeShopScene';
import { RunnerScene } from './scenes/minigames/runner/RunnerScene';
import { SceneManager } from './scenes/SceneManager';
import { DEMO_ZONE } from './scenes/zones/demoZone';
import { i18n } from './ui/i18n/I18n';
import { Hud } from './ui/overlays/Hud';
import { MainMenu } from './ui/overlays/MainMenu';
import { PauseOverlay } from './ui/overlays/PauseOverlay';
import { ResultsPanel } from './ui/overlays/ResultsPanel';

/** Maps world entity ids to the activity they launch. */
const ACTIVITY_BY_SOURCE: Record<string, { kind: string; id: string }> = {
  'runner-coach': { kind: 'runner', id: 'vocabulary-runner' },
  'listening-coach': { kind: 'listening', id: 'listening-runner' },
  barista: { kind: 'situational', id: 'coffee-shop' },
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
  const settings = await repositories.settings.load();
  i18n.setLanguage(settings.language === 'en' ? 'en' : 'es');

  const bus = new EventBus<GameEvents>();
  const entityFactory = new EntityFactory(
    new AssetLoader(new GltfModelSource()),
  );
  const sceneManager = new SceneManager(renderer);
  const tts = new TtsAdapter();
  const recognition = new SpeechRecognitionAdapter();

  const activityFactory = new ActivityFactory();
  activityFactory.register('runner', (request) => new RunnerScene(request));
  activityFactory.register(
    'listening',
    (request) => new RunnerScene(request, { listening: true, tts }),
  );
  activityFactory.register(
    'situational',
    (request) => new CoffeeShopScene(request, { tts, recognition }),
  );

  // --- UI overlays -------------------------------------------------------
  const menu = new MainMenu();
  const pauseOverlay = new PauseOverlay();
  const resultsPanel = new ResultsPanel();
  const hud = new Hud();

  async function refreshHud(): Promise<void> {
    const [progress, states] = await Promise.all([
      repositories.progress.load(),
      repositories.srs.loadAll(),
    ]);
    const zoneDone = DEMO_UNIT.collectItems().filter((item) =>
      states.has(item.id),
    ).length;
    hud.update({
      xp: progress.xp,
      streakDays: progress.streak.current,
      zoneName: 'A1',
      zoneDone,
      zoneTotal: DEMO_UNIT.itemCount(),
    });
  }

  // --- engine and scenes --------------------------------------------------
  const engine = GameEngine.initialize(new RafScheduler());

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
    if (import.meta.env.DEV) {
      (window as unknown as Record<string, unknown>)['__exploration'] =
        exploration;
    }
    return exploration;
  }

  // --- game state machine --------------------------------------------------
  const machine = new GameStateMachine(
    {
      menu: {
        name: 'menu',
        onEnter: () =>
          menu.show(
            () => machine.transitionTo('exploring'),
            (language) => {
              void repositories.settings.save({ ...settings, language });
              hud.rerender();
            },
          ),
        onExit: () => menu.hide(),
      },
      exploring: { name: 'exploring' },
      inActivity: { name: 'inActivity' },
      paused: {
        name: 'paused',
        onEnter: () => {
          engine.pause();
          pauseOverlay.show(() => machine.transitionTo('exploring'));
        },
        onExit: () => {
          engine.resume();
          pauseOverlay.hide();
        },
      },
    },
    'menu',
    bus,
  );

  InputManager.getInstance().setCommand('pause', {
    execute: () => {
      if (machine.current === 'exploring') {
        machine.transitionTo('paused');
      } else if (machine.current === 'paused') {
        machine.transitionTo('exploring');
      }
    },
  });

  // --- activities -----------------------------------------------------------
  async function launchActivity(sourceId: string): Promise<void> {
    const activity = ACTIVITY_BY_SOURCE[sourceId];
    if (!activity || !hint || !machine.canTransitionTo('inActivity')) {
      return;
    }

    let exercises: ReturnType<typeof buildChoiceExercises> = [];
    if (activity.kind !== 'situational') {
      const states = await repositories.srs.loadAll();
      const plan = new SessionPlanner(DEMO_UNIT).plan(
        states,
        Date.now(),
        BALANCE.session,
      );
      const targets = [...plan.review, ...plan.fresh].slice(0, 10);
      if (targets.length === 0) {
        hint.textContent = i18n.t('hint.allReviewed');
        return;
      }
      exercises = buildChoiceExercises(targets, DEMO_ITEMS);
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
      exercises,
      session,
      aspectRatio: aspectRatio(),
      ...(activity.kind === 'situational'
        ? { scenario: COFFEE_SHOP_SCENARIO }
        : {}),
    });
    minigame.onFinished((summary: MinigameSummary) => {
      void enterExploration().then(() => {
        machine.transitionTo('exploring');
        resultsPanel.show(summary, () => void refreshHud());
      });
    });

    currentExploration = null;
    hint.textContent = '';
    machine.transitionTo('inActivity');
    await sceneManager.switchTo(minigame);
  }

  bus.on('activity:requested', ({ sourceId }) => {
    launchActivity(sourceId).catch((error: unknown) =>
      console.error('Failed to launch activity', error),
    );
  });
  bus.on('item:reviewed', () => void refreshHud());
  // XP/streak are persisted when the activity finishes, so refresh again.
  bus.on('activity:completed', () => void refreshHud());

  // --- boot ------------------------------------------------------------------
  await enterExploration();
  InputManager.getInstance().attach(window);
  hud.mount();
  await refreshHud();
  i18n.onChange(() => hud.rerender());

  engine.addUpdatable(sceneManager);
  engine.addRenderable(sceneManager);
  engine.addUpdatable({
    update: () => {
      if (!currentExploration || machine.current !== 'exploring') {
        return;
      }
      const target = currentExploration.interactionTarget;
      hint.textContent = target
        ? i18n.t('hint.interact', { target })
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
