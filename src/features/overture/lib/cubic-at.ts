import { at } from '@shared/lib/at';
import { bezierAt } from '@shared/math/bezier-at';
import type { Rail } from '../types/rail.type';

/** One coordinate of the cubic at `t`. `index` is that coordinate of its first knot. */
export function cubicAt(rail: Rail, index: number, t: number): number {
  return bezierAt(
    [at(rail, index), at(rail, index + 2), at(rail, index + 4), at(rail, index + 6)],
    t,
  );
}
