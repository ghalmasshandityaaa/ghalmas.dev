import { at } from '@shared/lib/at';
import { lerp } from '@shared/math/lerp';
import { KNOT_WAIST } from '../../constants/knot-waist.constant';
import type { Point } from '../../types/point.type';
import type { Strand } from '../../types/strand.type';
import { blendStrands } from '../blend-strands';
import { gatherEnds } from '../strand/gather-ends';
import { smoothHalf } from './smooth-half';

/**
 * The cloud's contours on their way to the loop's lanes.
 *
 * @param middle height of the crossing
 * @param turn 0 is the cloud, 1 the waist that every contour passes through, 2 the loop
 */
export function pinchContours(
  cloud: readonly Strand[],
  loop: readonly Strand[],
  middle: number,
  turn: number,
): readonly Strand[] {
  const waist = loop.map((lane) => {
    const gather = (end: number): Point => [500, lerp(middle, end, KNOT_WAIST)];
    return gatherEnds(lane, gather(at(lane, 1)), gather(at(lane, lane.length - 1)));
  });
  return turn < 1
    ? blendStrands(cloud, waist, turn).map((contour) => smoothHalf(contour, turn))
    : blendStrands(waist, loop, turn - 1);
}
