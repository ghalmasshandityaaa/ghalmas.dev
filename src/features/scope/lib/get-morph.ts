import { clamp } from '@shared/math/clamp';
import { MORPH_WINDOWS } from '../constants/morph-windows.constant';

/** @param reveal how far the drawing has passed through its reading area, 0..1 */
export function getMorph(reveal: number): number {
  return MORPH_WINDOWS.reduce(
    (morph, [start, end]) => morph + clamp((reveal - start) / (end - start), 0, 1),
    0,
  );
}
