import { formatPoint } from '@shared/svg/format-point';
import { LAST_STRAND } from '../../constants/last-strand.constant';
import { TAU } from '../../constants/tau.constant';
import type { Drawing } from '../../interfaces/drawing.interface';

const { sin, cos } = Math;

/** The loose bend travels down the free length of cord alongside the copy. */
export function drawLead(progress: number): Drawing {
  let ink = '';
  let thread = '';
  for (let i = 0; i <= LAST_STRAND.lead; i++) {
    const t = i / LAST_STRAND.lead;
    const phase = TAU * (1.3 * (progress - 0.5) - 0.16 * t);
    const y = 242 + 102 * sin(phase);
    const x = 96 + 29 * cos(phase) - 18 * t;
    // Round the fold even when the section leaves very little vertical room.
    const line =
      `M60 0C${formatPoint(60, y * 0.54)} ${formatPoint(x, y * 0.38)} ${formatPoint(x, y)}` +
      `C${formatPoint(x, y + (500 - y) * 0.62)} ${formatPoint(60, 500 - (500 - y) * 0.54)} 60 500`;
    if (i) ink += line;
    else thread = line;
  }
  return { ink, thread, dots: '', bead: '' };
}
