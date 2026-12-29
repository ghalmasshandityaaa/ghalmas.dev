import { at } from '@shared/lib/at';
import { bezierAt } from '@shared/math/bezier-at';
import type { Point } from '../../types/point.type';
import type { Strand } from '../../types/strand.type';

/** @param run distance along the strand, in cubics from its start */
export function pointOnStrand(strand: Strand, run: number): Point {
  const cubic = Math.min(Math.floor(run), (strand.length - 2) / 6 - 1);
  const along = (axis: number): number => {
    const knot = (k: number): number => at(strand, (cubic * 3 + k) * 2 + axis);
    return bezierAt([knot(0), knot(1), knot(2), knot(3)], run - cubic);
  };
  return [along(0), along(1)];
}
