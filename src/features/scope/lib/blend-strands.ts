import type { Strand } from '../types/strand.type';
import { blendPoints } from './blend-points';

export function blendStrands(
  from: readonly Strand[],
  to: readonly Strand[],
  t: number,
): readonly Strand[] {
  return from.map((strand, i) => blendPoints(strand, to[i], t));
}
