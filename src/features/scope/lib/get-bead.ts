import { at } from '@shared/lib/at';
import { lerp } from '@shared/math/lerp';
import { formatPoint } from '@shared/svg/format-point';
import { nodeAt } from '@shared/svg/node-at';
import { DRAWN_PULSE } from '../constants/drawn-pulse.constant';
import type { Figure } from '../interfaces/figure.interface';
import type { ScopePose } from '../interfaces/scope-pose.interface';
import { findRun } from './strand/find-run';
import { pointOnStrand } from './strand/point-on-strand';

/** The thread's cubics on the right half of an outline. */
const [RIGHT_START, RIGHT_END] = [3, 7];

/** The red dot, at an even pace along the thread. Empty outside the block. */
export function getBead(
  { thread, mirror = 0 }: Figure,
  { pulse, height, bottom }: ScopePose,
): string {
  if (pulse < 0 || pulse > 1) return '';
  if (pulse > DRAWN_PULSE) {
    const fall = (pulse - DRAWN_PULSE) / (1 - DRAWN_PULSE);
    return nodeAt(formatPoint(at(thread, thread.length - 2), lerp(height, bottom, fall)));
  }
  const run = findRun(thread, pulse / DRAWN_PULSE);
  const inRight = run > RIGHT_START && run < RIGHT_END;
  const place = inRight ? lerp(run, RIGHT_START + RIGHT_END - run, mirror) : run;
  return nodeAt(formatPoint(...pointOnStrand(thread, place)));
}
