import { LAST_TICK } from '../../../constants/last-tick.constant';
import { nodeAt } from '@shared/svg/node-at';
import { formatDialPoint } from './format-dial-point';
import { getCrest } from './get-crest';
import { getTickRadius } from './get-tick-radius';

export function traceHourNodes(sweep: number, progress: number): string {
  let dots = '';
  for (let i = 0; i <= LAST_TICK; i += 15) {
    const angle = (Math.PI * i) / LAST_TICK;
    const radius = getTickRadius(angle, getCrest(angle, sweep), progress);
    dots += nodeAt(formatDialPoint(angle, radius + 16));
  }
  return dots;
}
