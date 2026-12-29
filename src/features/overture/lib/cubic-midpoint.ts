import { at } from '@shared/lib/at';
import type { Rail } from '../types/rail.type';

/** One coordinate of the cubic's midpoint. `index` is that coordinate of its first knot. */
export function cubicMidpoint(rail: Rail, index: number): number {
  const handles = at(rail, index + 2) + at(rail, index + 4);
  return (at(rail, index) + 3 * handles + at(rail, index + 6)) / 8;
}
