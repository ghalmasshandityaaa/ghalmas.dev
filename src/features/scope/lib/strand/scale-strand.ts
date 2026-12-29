import type { Point } from '../../types/point.type';
import type { Strand } from '../../types/strand.type';

/** Shrinks a strand into `from` and carries that point to `to`. */
export function scaleStrand(strand: Strand, scale: number, from: Point, to: Point): Strand {
  return strand.map((value, i) => {
    const axis = i % 2 ? 1 : 0;
    return to[axis] + (value - from[axis]) * scale;
  });
}
