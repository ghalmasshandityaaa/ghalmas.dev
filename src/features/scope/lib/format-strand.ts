import { roundTenth } from '@shared/math/round-tenth';
import type { Strand } from '../types/strand.type';

/** Repeated cubics share one `C`. */
export function formatStrand(strand: Strand): string {
  const [x = 0, y = 0, ...cubics] = strand.map(roundTenth);
  return `M${x} ${y}C${cubics.join(' ')}`;
}
