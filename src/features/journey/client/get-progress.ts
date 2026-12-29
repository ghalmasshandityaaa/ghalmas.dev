import type { Scene } from '../interfaces/scene.interface';
import type { Viewport } from '../interfaces/viewport.interface';

/** 0 as the scene enters at the bottom of the viewport, 1 as it leaves at the top. */
export function getProgress({ top, height }: Scene, viewport: Viewport): number {
  return viewport.still ? 0.5 : (viewport.bottom - top) / (viewport.height + height);
}
