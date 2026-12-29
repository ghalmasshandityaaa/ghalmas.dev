import { at } from '@shared/lib/at';
import { roundTenth } from '@shared/math/round-tenth';

/** Moves a knot together with its two handles, so the wire never kinks. */
export function shiftKnot(rail: number[], knotIndex: number, shiftX: number, shiftY: number): void {
  const last = Math.min(knotIndex + 2, rail.length - 2);
  for (let i = Math.max(0, knotIndex - 2); i <= last; i += 2) {
    rail[i] = roundTenth(at(rail, i) + shiftX);
    rail[i + 1] = roundTenth(at(rail, i + 1) + shiftY);
  }
}
