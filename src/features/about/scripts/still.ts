import { expose } from '@features/flight/render/expose';
import { Star } from '@features/flight/render/star';
import type { Shape } from '../shapes/solid';

/** Draws a finished shape once, behind its own chapter. */
export function still(scene: Element, art: Element, shape: Shape): void {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  canvas.className = 'still';
  canvas.setAttribute('aria-hidden', 'true');
  scene.append(canvas);
  new ResizeObserver(() => {
    const { left, top, width, height } = scene.getBoundingClientRect();
    const spot = art.getBoundingClientRect();
    if (!width || !height) return;
    const scale = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const frame = context.createImageData(canvas.width, canvas.height);
    const paint = expose(frame, scale);
    const box = new DOMRect(spot.left - left, spot.top - top, spot.width, spot.height);
    const draw = shape(box, { width, height, time: 3 });
    const count = width < 760 ? 20000 : 46000;
    for (let index = 0; index < count; index++) {
      const dot = new Star(index);
      draw(dot, index * 4);
      paint(dot);
    }
    context.putImageData(frame, 0, 0);
  }).observe(scene);
}
