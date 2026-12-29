import { STRAND_COUNTS } from '../../constants/strand-counts.constant';
import type { Figure } from '../../interfaces/figure.interface';
import type { Strand } from '../../types/strand.type';
import { getBracesLayout } from './get-braces-layout';
import { traceArrow } from './trace-arrow';
import { traceBrace } from './trace-brace';
import { traceRoundTrip } from './trace-round-trip';

/** Backend APIs: a request and its response inside curly braces. */
export function drawBraces(height: number, drift: number): Figure {
  const layout = getBracesLayout(height, drift);
  const { middle, half, hook, gap, travel, slim } = layout;
  const contours: Strand[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < STRAND_COUNTS.half; i++) {
      contours.push(traceBrace(layout, i / (STRAND_COUNTS.half - 1), side));
    }
  }
  const links: Strand[] = [];
  const row = STRAND_COUNTS.links / 2;
  for (const side of [1, -1]) {
    for (let i = 0; i < row; i++) {
      // The thread takes the middle lane.
      const lane = i < row / 2 ? i - row / 2 : i - row / 2 + 1;
      links.push(traceArrow(layout, lane * 7 * slim, side));
    }
  }
  return {
    contours,
    links,
    thread: traceRoundTrip(layout, height),
    nodes: [
      [500 - hook, middle - half],
      [102, middle],
      [500 - hook, middle + half],
      [354 + travel, middle - gap],
      [646 - travel, middle + gap],
      [500 + hook, middle + half],
      [898, middle],
      [500 + hook, middle - half],
    ],
  };
}
