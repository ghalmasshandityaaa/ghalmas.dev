import { at } from '@shared/lib/at';
import { lerp } from '@shared/math/lerp';
import type { Strand } from '../../types/strand.type';

/**
 * Rounds the corner between two cubics by turning their handles into one line.
 *
 * @param joint number of cubics before the corner
 * @param amount 0 leaves the corner alone, 1 removes it
 */
export function weldJoint(strand: Strand, joint: number, amount: number): Strand {
  const x = joint * 6;
  const handle = (offset: number): [x: number, y: number, length: number] => {
    const dx = at(strand, x + offset) - at(strand, x);
    const dy = at(strand, x + offset + 1) - at(strand, x + 1);
    return [dx, dy, Math.hypot(dx, dy)];
  };
  const [backX, backY, back] = handle(-2);
  const [aheadX, aheadY, ahead] = handle(2);
  const angle = Math.atan2(aheadY / ahead - backY / back, aheadX / ahead - backX / back);
  const turn = (value: number, i: number): number => {
    const length = i < x ? -back : ahead;
    const direction = i % 2 ? Math.sin(angle) : Math.cos(angle);
    return lerp(value, at(strand, x + (i % 2)) + length * direction, amount);
  };
  const isHandle = (i: number): boolean => i >= x - 2 && i < x + 4 && i >> 1 !== joint * 3;
  return strand.map((value, i) => (isHandle(i) ? turn(value, i) : value));
}
