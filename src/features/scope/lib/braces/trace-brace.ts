import type { BracesLayout } from '../../interfaces/braces-layout.interface';
import type { Strand } from '../../types/strand.type';
import { Route } from '../route';

/**
 * One stroke of a curly brace, top to bottom. The strokes meet at the ends and the
 * point and spread along the stems, so a bundle swells like a pen stroke.
 *
 * @param t position in the bundle, 0..1, outside to inside
 * @param side -1 for `{`, 1 for `}`
 */
export function traceBrace(
  { middle, half, slim, hook }: BracesLayout,
  t: number,
  side: number,
): Strand {
  const x = (distance: number): number => 500 + side * distance;
  const stem = 398 - (70 + 70 * t) * slim;
  const point = 398 - 8 * t;
  const reach = half * 0.42;
  const waist = half * 0.46;
  return new Route([x(hook), middle - half])
    .curve(
      [x(hook + 66 * slim), middle - half + 8 * t],
      [x(stem), middle - waist - reach],
      [x(stem), middle - waist],
    )
    .curve([x(stem), middle - waist * 0.3], [x(point - 44 * slim), middle], [x(point), middle])
    .curve(
      [x(point - 44 * slim), middle],
      [x(stem), middle + waist * 0.3],
      [x(stem), middle + waist],
    )
    .curve(
      [x(stem), middle + waist + reach],
      [x(hook + 66 * slim), middle + half - 8 * t],
      [x(hook), middle + half],
    ).strand;
}
