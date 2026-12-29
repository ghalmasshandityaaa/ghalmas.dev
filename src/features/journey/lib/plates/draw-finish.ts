import { formatPoint } from '@shared/svg/format-point';
import { LAST_STRAND } from '../../constants/last-strand.constant';
import { TAU } from '../../constants/tau.constant';
import type { Drawing } from '../../interfaces/drawing.interface';

/** One last loop before the thread leaves at the centre of the page. */
export function drawFinish(progress: number, start: number): Drawing {
  let ink = '';
  let thread = '';
  for (let i = 0; i <= LAST_STRAND.finish; i++) {
    const t = i / LAST_STRAND.finish;
    const phase = TAU * (progress - 0.17 * t);
    const x = 356 + 195 * Math.cos(phase);
    const y = 103 + 38 * Math.sin(phase);
    const line =
      `M${start} 0C${start} ${142 - 82 * t} ${formatPoint(x, y - 80)} ${formatPoint(x, y)}` +
      `C${formatPoint(x, y + 95)} 500 ${64 + 107 * t} 500 228`;
    if (i) ink += line;
    else thread = line;
  }
  return { ink, thread, dots: '', bead: '' };
}
