import { WebGLRenderer } from 'three';
import { EventBus } from './core/EventBus';
import type { GameEvents } from './core/events';
import { GameEngine } from './core/GameEngine';
import { InputManager } from './core/input/InputManager';
import { RafScheduler } from './core/RafScheduler';
import { EntityFactory } from './entities/EntityFactory';
import { AssetLoader } from './scenes/assets/AssetLoader';
import { GltfModelSource } from './scenes/assets/GltfModelSource';
import { ExplorationScene } from './scenes/ExplorationScene';
import { SceneManager } from './scenes/SceneManager';
import { DEMO_ZONE } from './scenes/zones/demoZone';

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

  const bus = new EventBus<GameEvents>();
  const factory = new EntityFactory(new AssetLoader(new GltfModelSource()));
  const exploration = new ExplorationScene(
    'exploration',
    DEMO_ZONE,
    factory,
    bus,
    container.clientWidth / container.clientHeight,
  );

  const sceneManager = new SceneManager(renderer);
  await sceneManager.switchTo(exploration);

  InputManager.getInstance().attach(window);

  const engine = GameEngine.initialize(new RafScheduler());
  engine.addUpdatable(sceneManager);
  engine.addRenderable(sceneManager);

  // Minimal interaction feedback until the real HUD lands in Phase 7.
  let activityMessageUntil = 0;
  engine.addUpdatable({
    update: () => {
      if (performance.now() < activityMessageUntil) {
        return; // keep showing the activity message briefly
      }
      const target = exploration.interactionTarget;
      hint.textContent = target ? `Presiona E para interactuar (${target})` : '';
    },
  });
  bus.on('activity:requested', ({ sourceId }) => {
    hint.textContent = `Actividad solicitada: ${sourceId}`;
    activityMessageUntil = performance.now() + 2000;
  });

  window.addEventListener('resize', () => {
    renderer.setSize(container.clientWidth, container.clientHeight);
    exploration.handleResize(container.clientWidth / container.clientHeight);
  });

  engine.start();
}

bootstrap().catch((error: unknown) => {
  console.error('Failed to start the game', error);
});
