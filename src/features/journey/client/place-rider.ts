import type { Scene } from '../interfaces/scene.interface';
import type { Viewport } from '../interfaces/viewport.interface';
import { nodeAt } from '@shared/svg/node-at';

// Sample just the active thread off-document, without forcing a layout of the drawings.
const sampler = document.createElementNS('http://www.w3.org/2000/svg', 'path');

/** A joint is handed to the next plate exactly as it crosses the viewport centre. */
export function placeRider(scene: Scene, viewport: Viewport, thread: string): void {
  const { rider, top, height } = scene;
  const travel = (viewport.top + viewport.height / 2 - top) / height;
  if (!viewport.still && travel >= 0 && travel < 1) {
    sampler.setAttribute('d', thread);
    const { x, y } = sampler.getPointAtLength(sampler.getTotalLength() * travel);
    rider.setAttribute('d', nodeAt(`${x} ${y}`));
  } else if (rider.hasAttribute('d')) {
    rider.removeAttribute('d');
  }
}
