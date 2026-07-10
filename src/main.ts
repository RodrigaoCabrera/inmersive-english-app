import { BootScene } from './scenes/BootScene';

const container = document.getElementById('app');
if (!container) {
  throw new Error('Missing #app container element');
}

const bootScene = new BootScene(container);
bootScene.start();
