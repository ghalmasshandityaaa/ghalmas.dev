import type { Point } from '../../types/point.type';
import type { Strand } from '../../types/strand.type';
import { pointOnStrand } from '../strand/point-on-strand';

/**
 * Where the nodes sit: the first four on the left half, the others on the right half.
 *
 * @param runs each node's place on its half, in cubics from the start
 */
export function getSeats(left: Strand, right: Strand, runs: readonly number[]): readonly Point[] {
  return runs.map((run, i) => pointOnStrand(i < 4 ? left : right, run));
}
