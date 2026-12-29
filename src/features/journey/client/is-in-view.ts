import type { Scene } from '../interfaces/scene.interface';
import type { Viewport } from '../interfaces/viewport.interface';

/** Hidden scenes measure zero height. */
export function isInView({ top, height }: Scene, viewport: Viewport): boolean {
  return height > 0 && top <= viewport.bottom && top + height >= viewport.top;
}
