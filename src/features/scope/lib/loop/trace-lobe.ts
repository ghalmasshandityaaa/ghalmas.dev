import type { LoopLayout } from '../../interfaces/loop-layout.interface';
import type { Strand } from '../../types/strand.type';
import { Route } from '../route';

const { PI, cos, sin } = Math;

/**
 * Half of one lane: from the crossing over the top of a lobe and back to the crossing.
 * An outer lane of one lobe carries on as an inner lane of the other.
 *
 * @param lane distance outside the centre lane
 * @param side -1 for the left lobe, 1 for the right lobe
 */
export function traceLobe(
  { middle, radius, distance, slope }: LoopLayout,
  lane: number,
  side: number,
): Strand {
  const lobe = { x: 500 + side * distance, y: middle, r: radius + lane };
  const x = 500 - side * lane * cos(slope);
  const rise = lane * sin(slope);
  const inner = lobe.x - side * lobe.r * cos(slope);
  const start = side < 0 ? -slope : PI + slope;
  return new Route([x, middle - rise])
    .line(inner, middle - lobe.r * sin(slope))
    .arc(lobe, start, start + side * (2 * PI - 2 * slope), 2)
    .line(x, middle + rise).strand;
}
