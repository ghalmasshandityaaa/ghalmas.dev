import { LAST_TICK } from '../../../constants/last-tick.constant';
import { formatDialPoint } from './format-dial-point';
import { getCrest } from './get-crest';
import { getTickRadius } from './get-tick-radius';

/** Every fifth tick reaches in to the face of the clock. */
export function traceTicks(sweep: number, progress: number): string {
  let ink = '';
  for (let i = 0; i <= LAST_TICK; i++) {
    const angle = (Math.PI * i) / LAST_TICK;
    const crest = getCrest(angle, sweep);
    const outer = getTickRadius(angle, crest, progress);
    const inner = i % 5 ? outer - 18 - crest * 0.35 : 386;
    ink += `M${formatDialPoint(angle, outer)}L${formatDialPoint(angle, inner)}`;
  }
  return ink;
}
