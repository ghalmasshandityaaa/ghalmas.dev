import { TAU } from '../../../constants/tau.constant';
import { formatDialPoint } from './format-dial-point';

const { sin, PI } = Math;

/** Curved rays fill the part of the dial the hand has passed. */
export function traceWorkedHours(sweep: number, progress: number): string {
  let ink = '';
  for (let i = 1; i < 36; i++) {
    const t = i / 36;
    const angle = sweep + (PI - sweep) * t;
    const bend = sin(t * PI) * (0.19 + 0.68 * sin(t * PI + progress * TAU));
    ink +=
      `M${formatDialPoint(angle, 380)}C${formatDialPoint(angle + bend, 273)}` +
      ` ${formatDialPoint(angle - bend, 147)} 500 491`;
  }
  return ink;
}
