import type { Strand } from '../../types/strand.type';

export function reverseStrand(strand: Strand): Strand {
  // Reversing swaps every x and y, so each coordinate comes from its pair's other half.
  return strand.map((_, i) => strand[strand.length - 1 - (i ^ 1)] ?? 0);
}
