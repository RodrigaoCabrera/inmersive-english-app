import { PCFSoftShadowMap, WebGLRenderer } from 'three';
import { ActivityFactory } from './activities/ActivityFactory';
import { ActivitySession } from './activities/ActivitySession';
import {
  buildChoiceExercises,
  selectObjectItems,
} from './activities/exerciseBuilder';
import type { MinigameSummary } from './activities/Minigame';
import { SpeechRecognitionAdapter } from './audio/SpeechRecognitionAdapter';
import { TtsAdapter } from './audio/TtsAdapter';
import { avatarById } from './config/avatars';
import { BALANCE } from './config/balance';
import { ITEM_MODELS } from './content/itemAssets';
import { loadContent } from './content/loader';
import { EventBus } from './core/EventBus';
import type { GameEvents } from './core/events';
import { GameEngine } from './core/GameEngine';
import { InputManager } from './core/input/InputManager';
import { RafScheduler } from './core/RafScheduler';
import { GameStateMachine } from './core/states/GameStateMachine';
import { EntityFactory } from './entities/EntityFactory';
import { computeAchievements } from './learning/achievements';
import { CEFR_LEVELS, nextLevel, type CefrLevel } from './learning/items';
import {
  completeLevel,
  isLevelComplete,
  recommendedLevel,
} from './learning/progression';
import { summarizeUnit } from './learning/roadmap';
import { SessionPlanner } from './learning/SessionPlanner';
import { Sm2Strategy } from './learning/srs/Sm2Strategy';
import { createIndexedDbRepositories } from './persistence/indexeddb/IndexedDbRepositories';
import { AssetLoader } from './scenes/assets/AssetLoader';
import { GltfModelSource } from './scenes/assets/GltfModelSource';
import { ExplorationScene } from './scenes/ExplorationScene';
import { CoffeeShopScene } from './scenes/minigames/coffeeshop/CoffeeShopScene';
import { RunnerScene } from './scenes/minigames/runner/RunnerScene';
import { SceneManager } from './scenes/SceneManager';
import type { ZoneDescriptor } from './scenes/zones/ZoneBuilder';
import { ZONE_TOURS } from './scenes/tour/tours';
import type { TourStop } from './scenes/tour/ZoneTour';
import { A1_ZONE, A2_ZONE } from './scenes/zones/zones';
import { i18n } from './ui/i18n/I18n';
import { ensureTheme } from './ui/kit/theme';
import { Onboarding, type OnboardingProfile } from './ui/onboarding/Onboarding';
import { Hud } from './ui/overlays/Hud';
import { Notebook, type NotebookData } from './ui/overlays/Notebook';
import { PauseOverlay } from './ui/overlays/PauseOverlay';
import { ResultsPanel } from './ui/overlays/ResultsPanel';
import { TourOverlay } from './ui/overlays/TourOverlay';
import { TravelOverlay } from './ui/overlays/TravelOverlay';
import { ZoneMap, type ZoneSummary } from './ui/overlays/ZoneMap';

/** Maps world entity ids to the activity they launch. */
const ACTIVITY_BY_SOURCE: Record<string, { kind: string; id: string }> = {
  'runner-coach': { kind: 'runner', id: 'vocabulary-runner' },
  'listening-coach': { kind: 'listening', id: 'listening-runner' },
  barista: { kind: 'situational', id: 'coffee-shop' },
};

const ZONE_BY_LEVEL: Partial<Record<CefrLevel, ZoneDescriptor>> = {
  A1: A1_ZONE,
  A2: A2_ZONE,
};

/** Portal entity id → level it travels to. */
const PORTAL_DESTINATIONS: Record<string, CefrLevel> = {
  'portal-a2': 'A2',
  'portal-a1': 'A1',
};

async function bootstrap(): Promise<void> {
  ensureTheme();
  const container = document.getElementById('app');
  const hint = document.getElementById('hint');
  if (!container || !hint) {
    throw new Error('Missing #app or #hint element');
  }

  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  container.appendChild(renderer.domElement);
  const aspectRatio = (): number =>
    container.clientWidth / container.clientHeight;

  const content = loadContent();
  const repositories = await createIndexedDbRepositories();
  let settings = await repositories.settings.load();

  // The static landing links here with ?lang= (and ?edit=1 to redo the
  // character wizard); the game honors and persists that choice.
  const params = new URLSearchParams(window.location.search);
  const langParam = params.get('lang');
  if ((langParam === 'en' || langParam === 'es') && settings.language !== langParam) {
    settings = { ...settings, language: langParam };
    await repositories.settings.save(settings);
  }
  const forceOnboarding = params.get('edit') === '1';
  i18n.setLanguage(settings.language === 'en' ? 'en' : 'es');

  const bus = new EventBus<GameEvents>();
  const assets = new AssetLoader(new GltfModelSource());
  const entityFactory = new EntityFactory(assets);
  const sceneManager = new SceneManager(renderer);
  const tts = new TtsAdapter();
  const recognition = new SpeechRecognitionAdapter();

  const activityFactory = new ActivityFactory();
  activityFactory.register(
    'runner',
    (request) => new RunnerScene(request, { assets }),
  );
  activityFactory.register(
    'listening',
    (request) => new RunnerScene(request, { listening: true, tts, assets }),
  );
  activityFactory.register(
    'situational',
    (request) => new CoffeeShopScene(request, { tts, recognition, assets }),
  );

  // --- UI overlays -------------------------------------------------------
  const onboarding = new Onboarding(assets, {
    playerName: settings.playerName,
    avatarId: settings.avatarId,
    startLevel: settings.startLevel,
    goal: settings.goal,
    paceDaysPerWeek: settings.paceDaysPerWeek,
    paceMinutesPerSession: settings.paceMinutesPerSession,
  });
  const zoneMap = new ZoneMap();
  const tourOverlay = new TourOverlay();
  const notebook = new Notebook();
  const pauseOverlay = new PauseOverlay();
  const resultsPanel = new ResultsPanel();
  const hud = new Hud();
  let hasSeenTutorial = settings.hasSeenTutorial;
  let pendingZone: CefrLevel | null = null;
  let currentAvatarUrl = avatarById(settings.avatarId).modelUrl;

  /**
   * Mirrors a tiny profile summary to localStorage so the static landing
   * ('/') can personalize its hero without booting the game.
   */
  function syncProfileSummary(xp: number, completedLevels: readonly CefrLevel[]): void {
    try {
      localStorage.setItem(
        'ie:profile',
        JSON.stringify({
          name: settings.playerName,
          xp,
          zone: recommendedLevel(completedLevels),
          onboarded: settings.hasCompletedOnboarding,
        }),
      );
    } catch {
      // Landing personalization is best-effort only.
    }
  }

  // Transient hint messages survive the per-frame proximity hint updates.
  let hintLockUntil = 0;
  function showHintMessage(text: string): void {
    if (hint) {
      hint.textContent = text;
      hintLockUntil = performance.now() + 3000;
    }
  }

  let currentLevel: CefrLevel = 'A1';

  function levelItems(level: CefrLevel): readonly { readonly id: string }[] {
    return content.itemsByLevel.get(level) ?? [];
  }

  async function refreshHud(): Promise<void> {
    const [progress, states] = await Promise.all([
      repositories.progress.load(),
      repositories.srs.loadAll(),
    ]);
    const items = levelItems(currentLevel);
    const zoneDone = items.filter((item) => states.has(item.id)).length;
    hud.update({
      xp: progress.xp,
      zoneName: currentLevel,
      zoneDone,
      zoneTotal: items.length,
    });
    syncProfileSummary(progress.xp, progress.completedLevels);

    // Level completion: every item studied at least once unlocks the next.
    if (
      isLevelComplete(items, states) &&
      !progress.completedLevels.includes(currentLevel)
    ) {
      await repositories.progress.save(completeLevel(progress, currentLevel));
      const unlocked = nextLevel(currentLevel);
      if (unlocked) {
        bus.emit('zone:unlocked', { level: unlocked });
        showHintMessage(i18n.t('zone.unlocked', { zone: unlocked }));
      }
    }
  }

  /** Zone summaries for the zone picker: progress per level, no locking. */
  async function buildZoneSummaries(): Promise<ZoneSummary[]> {
    const [progress, states] = await Promise.all([
      repositories.progress.load(),
      repositories.srs.loadAll(),
    ]);
    const recommended = recommendedLevel(progress.completedLevels);
    return CEFR_LEVELS.map((level) => {
      const items = levelItems(level);
      return {
        level,
        built: Boolean(ZONE_BY_LEVEL[level]),
        done: items.filter((item) => states.has(item.id)).length,
        total: items.length,
        recommended: level === recommended,
      };
    });
  }

  /** Player hub data: activities due, calendar, roadmap and achievements
   * for the current zone. Derived entirely from existing repositories. */
  async function buildNotebookData(): Promise<NotebookData | null> {
    const group = content.levelGroups.get(currentLevel);
    if (!group) {
      return null;
    }
    const [progress, states] = await Promise.all([
      repositories.progress.load(),
      repositories.srs.loadAll(),
    ]);
    const now = Date.now();
    const units = group
      .getChildren()
      .map((unit) => summarizeUnit(unit, states, now));
    const plan = new SessionPlanner(group).plan(states, now, BALANCE.session);
    const items = levelItems(currentLevel);
    return {
      pendingReview: plan.review.length,
      newToday: plan.fresh.length,
      studiedDone: items.filter((item) => states.has(item.id)).length,
      studiedTotal: items.length,
      units,
      achievements: computeAchievements(progress, states, units),
      recommendedZone: recommendedLevel(progress.completedLevels),
    };
  }

  // --- engine and scenes --------------------------------------------------
  const engine = GameEngine.initialize(new RafScheduler());

  let currentExploration: ExplorationScene | null = null;

  async function enterExploration(level: CefrLevel): Promise<void> {
    const zone = ZONE_BY_LEVEL[level];
    if (!zone) {
      return;
    }
    currentLevel = level;
    const exploration = new ExplorationScene(
      `exploration-${level}`,
      zone,
      entityFactory,
      bus,
      aspectRatio(),
      currentAvatarUrl,
    );
    await sceneManager.switchTo(exploration);
    currentExploration = exploration;
    if (import.meta.env.DEV) {
      (window as unknown as Record<string, unknown>)['__exploration'] =
        exploration;
    }
    await refreshHud();
  }

  /** Enters the picked zone; the first visit ever starts with a flyover. */
  async function enterSelectedZone(): Promise<void> {
    if (!pendingZone) {
      return;
    }
    const level = pendingZone;
    pendingZone = null;
    await enterExploration(level);
    machine.transitionTo(hasSeenTutorial ? 'exploring' : 'tutorial');
  }

  // --- game state machine --------------------------------------------------
  const machine = new GameStateMachine(
    {
      // The marketing landing is a static page at '/'; this state is just
      // the boot origin — right after construction the bootstrap routes to
      // onboarding (first visit / ?edit=1) or the zone map.
      landing: { name: 'landing' },
      onboarding: {
        name: 'onboarding',
        onEnter: () => {
          const defaults: OnboardingProfile = {
            playerName: settings.playerName,
            avatarId: settings.avatarId,
            startLevel: settings.startLevel,
            goal: settings.goal,
            paceDaysPerWeek: settings.paceDaysPerWeek,
            paceMinutesPerSession: settings.paceMinutesPerSession,
          };
          onboarding.show(
            defaults,
            (profile) => {
              settings = {
                ...settings,
                ...profile,
                hasCompletedOnboarding: true,
              };
              void repositories.settings.save(settings);
              currentAvatarUrl = avatarById(profile.avatarId).modelUrl;
              void enterExploration(profile.startLevel).then(() => {
                machine.transitionTo('zoneMap');
              });
            },
            // Canceling character creation returns to the static home.
            () => window.location.assign('/'),
          );
        },
        onExit: () => onboarding.hide(),
      },
      zoneMap: {
        name: 'zoneMap',
        onEnter: () => {
          void buildZoneSummaries().then((zones) => {
            zoneMap.show(zones, (level) => {
              pendingZone = level;
              void enterSelectedZone();
            });
          });
        },
        onExit: () => zoneMap.hide(),
      },
      tutorial: {
        // First visit ever: aerial flyover over the zone's points of
        // interest, ending with a "your turn" stop at the player.
        name: 'tutorial',
        onEnter: () => {
          const zone = ZONE_BY_LEVEL[currentLevel];
          const exploration = currentExploration;
          if (!zone || !exploration) {
            machine.transitionTo('exploring');
            return;
          }
          const stops: TourStop[] = [
            ...(ZONE_TOURS[zone.id] ?? []),
            {
              focus: zone.spawn,
              titleKey: 'tour.controlsTitle',
              bodyKey: 'tour.controlsBody',
            },
          ];
          exploration.startTour(
            stops,
            (stop, index) =>
              tourOverlay.show(
                i18n.t(stop.titleKey),
                i18n.t(stop.bodyKey),
                index,
                stops.length,
                () => exploration.skipTour(),
              ),
            () => {
              hasSeenTutorial = true;
              settings = { ...settings, hasSeenTutorial: true };
              void repositories.settings.save(settings);
              machine.transitionTo('exploring');
            },
          );
        },
        onExit: () => tourOverlay.hide(),
      },
      exploring: { name: 'exploring' },
      notebook: {
        name: 'notebook',
        onEnter: () => {
          void buildNotebookData().then((data) => {
            if (!data) {
              machine.transitionTo('exploring');
              return;
            }
            notebook.show(data, () => machine.transitionTo('exploring'));
          });
        },
        onExit: () => notebook.hide(),
      },
      inActivity: { name: 'inActivity' },
      paused: {
        name: 'paused',
        onEnter: () => {
          engine.pause();
          pauseOverlay.show(
            () => machine.transitionTo('exploring'),
            () => machine.transitionTo('zoneMap'),
            // "Back to home" is a real navigation to the static landing.
            () => window.location.assign('/'),
          );
        },
        onExit: () => {
          engine.resume();
          pauseOverlay.hide();
        },
      },
    },
    'landing',
    bus,
  );

  // Boot routing: the marketing landing already happened at '/', so go
  // straight to character creation (first visit or ?edit=1) or the map.
  machine.transitionTo(
    settings.hasCompletedOnboarding && !forceOnboarding
      ? 'zoneMap'
      : 'onboarding',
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

  InputManager.getInstance().setCommand('openMap', {
    execute: () => {
      if (machine.current === 'exploring') {
        machine.transitionTo('zoneMap');
      }
    },
  });

  InputManager.getInstance().setCommand('openNotebook', {
    execute: () => {
      if (machine.current === 'exploring') {
        machine.transitionTo('notebook');
      }
    },
  });

  // --- portals ---------------------------------------------------------------
  // Zones are never locked; portals are free fast-travel between built zones.
  // The fade + arrival message keep the trip from reading as a game reset.
  const travelOverlay = new TravelOverlay();
  async function travelTo(destination: CefrLevel): Promise<void> {
    await travelOverlay.show(i18n.t('travel.to', { zone: destination }));
    await enterExploration(destination);
    travelOverlay.hide();
    showHintMessage(i18n.t('travel.arrived', { zone: destination }));
  }

  // --- activities -----------------------------------------------------------
  async function launchActivity(sourceId: string): Promise<void> {
    const destination = PORTAL_DESTINATIONS[sourceId];
    if (destination) {
      await travelTo(destination);
      return;
    }

    const activity = ACTIVITY_BY_SOURCE[sourceId];
    if (!activity || !hint || !machine.canTransitionTo('inActivity')) {
      return;
    }

    let exercises: ReturnType<typeof buildChoiceExercises> = [];
    if (activity.kind !== 'situational') {
      const unit = content.levelGroups.get(currentLevel);
      const pool = content.itemsByLevel.get(currentLevel);
      if (!unit || !pool) {
        return;
      }
      const states = await repositories.srs.loadAll();
      const plan = new SessionPlanner(unit).plan(
        states,
        Date.now(),
        BALANCE.session,
      );
      const planned = [...plan.review, ...plan.fresh];
      if (planned.length === 0) {
        showHintMessage(i18n.t('hint.allReviewed'));
        return;
      }
      // The car game only trains object-representable words; abstract
      // vocabulary is learned through other activity types.
      const selection = selectObjectItems(planned, pool, (id) =>
        Boolean(ITEM_MODELS[id]),
      );
      exercises = buildChoiceExercises(
        selection.targets.slice(0, 10),
        selection.pool,
        undefined,
        (itemId) => ITEM_MODELS[itemId],
      );
    }

    const scenario = content.scenarios.get(activity.id);
    if (activity.kind === 'situational' && !scenario) {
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
      exercises,
      session,
      aspectRatio: aspectRatio(),
      ...(activity.kind === 'situational' && scenario ? { scenario } : {}),
    });
    minigame.onFinished((summary: MinigameSummary) => {
      void enterExploration(currentLevel).then(() => {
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
  // XP is persisted when the activity finishes, so refresh again.
  bus.on('activity:completed', () => void refreshHud());

  // --- boot ------------------------------------------------------------------
  await enterExploration('A1');
  InputManager.getInstance().attach(window);
  hud.mount();
  await refreshHud();
  i18n.onChange(() => hud.rerender());

  engine.addUpdatable(sceneManager);
  engine.addRenderable(sceneManager);
  engine.addUpdatable({
    update: () => {
      if (
        !currentExploration ||
        machine.current !== 'exploring' ||
        performance.now() < hintLockUntil
      ) {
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
