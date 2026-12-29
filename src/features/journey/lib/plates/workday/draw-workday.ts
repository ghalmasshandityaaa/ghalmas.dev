import { TAU } from '../../../constants/tau.constant';
import type { Drawing } from '../../../interfaces/drawing.interface';
import { nodeAt } from '@shared/svg/node-at';
import { formatDialPoint } from './format-dial-point';
import { traceHourNodes } from './trace-hour-nodes';
import { traceHoursLeft } from './trace-hours-left';
import { traceTicks } from './trace-ticks';
import { traceWorkedHours } from './trace-worked-hours';

const { cos, PI } = Math;

export function drawWorkday(progress: number): Drawing {
  const sweep = PI * (0.5 + 0.46 * cos(PI * progress));
  const hand = formatDialPoint(sweep, 380);
  return {
    ink: traceTicks(sweep, progress) + traceWorkedHours(sweep, progress) + traceHoursLeft(sweep),
    thread:
      `M940 0C940 160 985 ${275 + 92 * cos(progress * TAU)} 985 436` +
      `C985 606 880 612 880 491A380 380 0 0 0 ${hand}` +
      `L500 491C${formatDialPoint(sweep, -70)} 500 534 500 620`,
    dots: traceHourNodes(sweep, progress),
    bead: nodeAt('500 491') + nodeAt(hand),
  };
}
