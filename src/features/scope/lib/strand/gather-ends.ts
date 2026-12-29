import { at } from '@shared/lib/at';
import type { Point } from '../../types/point.type';
import type { Strand } from '../../types/strand.type';

/** Moves both ends of a strand, handles included, so that it leaves them in the same direction. */
export function gatherEnds(strand: Strand, start: Point, end: Point): Strand {
  const last = strand.length - 2;
  return strand.map((value, i) => {
    const axis = i % 2 ? 1 : 0;
    if (i < 4) return value + start[axis] - at(strand, axis);
    if (i >= last - 2) return value + end[axis] - at(strand, last + axis);
    return value;
  });
}
