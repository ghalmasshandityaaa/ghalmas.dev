import { roundTenth } from '@shared/math/round-tenth';
import { formatPoint } from '@shared/svg/format-point';

const { sin, floor, round, PI } = Math;
const SPACING = 9;

/** Price updates stream down the right margin, a tick for each, beside the thread. */
export function traceUpdates(progress: number, height: number): string {
  const lines = round(height / SPACING);
  const travel = progress * 14;
  let ink = '';
  for (let i = 0; i < lines; i++) {
    const update = i - floor(travel);
    const u = (i + (travel % 1)) / lines;
    const size = 0.5 + 0.3 * sin(update * 2.4) + 0.2 * sin(update * 5.3);
    ink += `M${formatPoint(926, height * u)}h${roundTenth(-58 * size * sin(PI * u))}`;
  }
  return ink;
}
