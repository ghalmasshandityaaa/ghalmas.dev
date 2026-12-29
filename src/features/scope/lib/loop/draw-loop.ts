import { STRAND_COUNTS } from '../../constants/strand-counts.constant';
import type { OutlinedFigure } from '../../interfaces/outlined-figure.interface';
import type { Strand } from '../../types/strand.type';
import { traceTour } from '../trace-tour';
import { getLane } from './get-lane';
import { getLoopLayout } from './get-loop-layout';
import { getLoopOutline } from './get-loop-outline';
import { getLoopPoint } from './get-loop-point';
import { getLoopSeats } from './get-loop-seats';
import { traceLobe } from './trace-lobe';

const { half, links } = STRAND_COUNTS;

/** DevOps & CI/CD: an endless loop with the pipeline's stages moving along it. */
export function drawLoop(height: number, drift: number): OutlinedFigure {
  const layout = getLoopLayout(height);
  const trace = (first: number, count: number): Strand[] =>
    [-1, 1].flatMap((side) =>
      Array.from({ length: count }, (_, i) =>
        traceLobe(layout, layout.radius * getLane(first + i), side),
      ),
    );
  const outline = getLoopOutline(layout, height);
  const { turns, seats } = getLoopSeats(drift);
  return {
    contours: trace(0, half),
    links: trace(half, links / 2),
    thread: traceTour(outline, height, true),
    nodes: turns.map((turn) => getLoopPoint(layout, turn)),
    outline,
    seats,
  };
}
