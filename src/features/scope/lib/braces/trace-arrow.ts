import type { BracesLayout } from '../../interfaces/braces-layout.interface';
import type { Strand } from '../../types/strand.type';
import { Route } from '../route';

/**
 * One stroke of the request (`side` 1, pointing right) or the response (`side` -1).
 * The strokes leave a node together and end in nested barbs.
 */
export function traceArrow(
  { middle, gap, travel, slim }: BracesLayout,
  offset: number,
  side: number,
): Strand {
  const x = (distance: number): number => 500 + side * (distance + travel);
  const y = middle - side * gap;
  const tip = 152 - 2.3 * Math.abs(offset);
  const barb = 40 * slim;
  return new Route([x(-146), y])
    .curve([x(-118), y], [x(-112), y + offset], [x(-78), y + offset])
    .line(x(tip / 2 - 42), y + offset)
    .line(x(tip), y + offset)
    .line(x(tip - barb), y + offset + Math.sign(offset) * barb).strand;
}
