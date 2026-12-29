import { at } from '@shared/lib/at';
import type { Strand } from '../../types/strand.type';

/** The place that far along a strand, in cubics from its start. A cubic counts by its chord. */
export function findRun(strand: Strand, share: number): number {
  const chords: number[] = [];
  for (let i = 0; i + 6 < strand.length; i += 6) {
    const dx = at(strand, i + 6) - at(strand, i);
    chords.push(Math.hypot(dx, at(strand, i + 7) - at(strand, i + 1)));
  }
  let rest = share * chords.reduce((sum, chord) => sum + chord, 0);
  for (const [i, chord] of chords.entries()) {
    if (rest < chord) return i + rest / chord;
    rest -= chord;
  }
  return chords.length;
}
