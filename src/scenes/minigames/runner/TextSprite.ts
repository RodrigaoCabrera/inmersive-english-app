import { CanvasTexture, Sprite, SpriteMaterial } from 'three';

/**
 * Billboard label rendered from a 2D canvas. Used for option labels until
 * real 3D models represent meanings.
 */
export function createTextSprite(text: string): Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const context = canvas.getContext('2d');
  if (context) {
    context.font = 'bold 72px system-ui, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.lineWidth = 10;
    context.strokeStyle = 'rgba(0, 0, 0, 0.85)';
    context.strokeText(text, canvas.width / 2, canvas.height / 2);
    context.fillStyle = '#ffffff';
    context.fillText(text, canvas.width / 2, canvas.height / 2);
  }

  const sprite = new Sprite(
    new SpriteMaterial({ map: new CanvasTexture(canvas), transparent: true }),
  );
  sprite.scale.set(3.2, 1, 1);
  return sprite;
}
