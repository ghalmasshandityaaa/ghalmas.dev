import type { Cloud } from '../../interfaces/cloud.interface';
import type { Strand } from '../../types/strand.type';
import { Route } from '../route';
import { crossCircles } from './cross-circles';

const { PI } = Math;

/**
 * From the crown down one side to the middle of the base.
 *
 * @param side -1 for the left half, 1 for the right half
 * @param bend angle at which the outer lobe's two cubics meet, halfway unless given
 */
export function traceHalfCloud(
  { base, left, middle, right }: Cloud,
  side: number,
  bend?: number,
): Strand {
  const lobe = side < 0 ? left : right;
  const [crown, shoulder] = crossCircles(middle, lobe);
  // Turn away from the middle lobe, whichever sign atan2 returned.
  const start = side < 0 ? shoulder : shoulder > 0 ? shoulder - 2 * PI : shoulder;
  const end = side < 0 ? -1.5 * PI : PI / 2;
  const split = bend ?? (start + end) / 2;
  const fall = side < 0 && crown > 0 ? crown - 2 * PI : crown;
  return new Route([middle.x, middle.y - middle.r])
    .arc(middle, -PI / 2, fall, 1)
    .arc(lobe, start, split, 1)
    .arc(lobe, split, end, 1)
    .line((left.x + right.x) / 2, base).strand;
}
