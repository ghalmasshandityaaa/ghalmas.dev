import { at } from '@shared/lib/at';
import type { Figure } from '../../interfaces/figure.interface';
import type { Point } from '../../types/point.type';
import { blendPoints } from '../blend-points';
import { drawCloud } from '../cloud/draw-cloud';
import { getPhase } from '../get-phase';
import { drawLoop } from '../loop/draw-loop';
import { scaleStrand } from '../strand/scale-strand';
import { traceTour } from '../trace-tour';
import { blendOutlines } from './blend-outlines';
import { getSeats } from './get-seats';
import { hangDrops } from './hang-drops';
import { pinchContours } from './pinch-contours';
import { scaleNodes } from './scale-nodes';

/**
 * Cloud to loop. The drops draw back into the base, then crown and base meet in a waist.
 * Every line passes through it at that moment, so there the ring turns into a loop
 * without a jump. The waist then opens into the crossing and the inner lanes grow out of it.
 */
export function tieCloud(height: number, drift: number, t: number): Figure {
  const cloud = drawCloud(height, drift);
  const loop = drawLoop(height, drift);
  const turn = 2 * getPhase(t, 0.1, 1);
  const outline = blendOutlines(cloud.outline, loop.outline, Math.min(turn, 1));
  const runs = blendPoints(cloud.seats, loop.seats, getPhase(t, 0.25, 1));
  const seats = getSeats(outline.left, outline.right, runs);
  const centre: Point = [500, at(loop.outline.left, 1)];
  const contours = pinchContours(cloud.contours, loop.contours, centre[1], turn);
  if (turn < 1) {
    const from = getSeats(cloud.outline.left, cloud.outline.right, cloud.seats);
    const drops = hangDrops(cloud, from, seats, 1 - getPhase(t, 0, 0.4));
    return { contours, ...drops, thread: traceTour(outline, height, false) };
  }
  const open = turn - 1;
  const from = getSeats(loop.outline.left, loop.outline.right, loop.seats);
  return {
    contours,
    links: loop.links.map((lane) => scaleStrand(lane, open, centre, centre)),
    thread: traceTour(outline, height, true),
    nodes: scaleNodes(loop.nodes, from, seats, open),
    mirror: 1 - open,
  };
}
