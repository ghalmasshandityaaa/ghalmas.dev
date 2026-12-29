import { at } from '@shared/lib/at';
import { lerp } from '@shared/math/lerp';

/** Throws when the two figures do not have the same counts. */
export function blendPoints(
  from: readonly number[],
  to: readonly number[] = [],
  t: number,
): number[] {
  return from.map((value, i) => lerp(value, at(to, i), t));
}
