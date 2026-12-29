import { at } from '@shared/lib/at';
import { lerp } from '@shared/math/lerp';
import { STRAND_COUNTS } from '../../constants/strand-counts.constant';
import type { Figure } from '../../interfaces/figure.interface';
import type { Point } from '../../types/point.type';
import type { Strand } from '../../types/strand.type';
import { blendPoints } from '../blend-points';
import { drawBraces } from '../braces/draw-braces';
import { drawCloud } from '../cloud/draw-cloud';
import { getPhase } from '../get-phase';
import { scaleStrand } from '../strand/scale-strand';
import { closeStrokes } from './close-strokes';
import { getSeats } from './get-seats';
import { hangDrops } from './hang-drops';
import { openThread } from './open-thread';

const { half, links } = STRAND_COUNTS;
/** Where the nodes sit on the braces' outer strokes. The middle two sit on the thread instead. */
const BRACE_SEATS = [0, 2, 4, 4, 4, 4, 2, 0];
const onThread = (node: number): boolean => node === 3 || node === 4;

/**
 * Braces to cloud. The arrows draw back into their nodes while request and response close
 * into one line; that line opens again as the cloud's outline. The braces' ends meet above
 * and below it, and the nodes slide along them to the base before they drop.
 */
export function closeBraces(height: number, drift: number, t: number): Figure {
  const braces = drawBraces(height, drift);
  const cloud = drawCloud(height, drift);
  const close = getPhase(t, 0, 0.85);
  const turn = 2 * getPhase(t, 0, 0.84);
  const contours = closeStrokes(braces.contours, cloud, close);
  const seatsOn = (strands: readonly Strand[], runs: readonly number[]): readonly Point[] =>
    getSeats(at(strands, 0), at(strands, half), runs);
  const from = seatsOn(cloud.contours, cloud.seats);
  const middle = at(braces.nodes, 1)[1];
  const seats = seatsOn(contours, blendPoints(BRACE_SEATS, cloud.seats, close)).map(
    (seat, i): Point => {
      if (!onThread(i)) return seat;
      const [[startX, startY], [endX, endY]] = [at(braces.nodes, i), at(from, i)];
      const y = turn < 1 ? lerp(startY, middle, turn) : lerp(middle, endY, turn - 1);
      return [lerp(startX, endX, turn / 2), y];
    },
  );
  const arrow = 1 - getPhase(t, 0, 0.45);
  const drops = hangDrops(cloud, from, seats, getPhase(t, 0.6, 1));
  const arrows = braces.links.map((link, i) => {
    const node = i < links / 2 ? 3 : 4;
    return scaleStrand(link, arrow, at(braces.nodes, node), at(seats, node));
  });
  const thread = openThread(braces, cloud, height, turn);
  return { contours, ...drops, thread, ...(arrow > 0 && { links: arrows }) };
}
