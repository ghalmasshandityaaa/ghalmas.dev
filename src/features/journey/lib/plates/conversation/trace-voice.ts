import { lerp } from '@shared/math/lerp';
import { formatPoint } from '@shared/svg/format-point';
import { TAU } from '../../../constants/tau.constant';
import type { Speaker } from '../../../interfaces/speaker.interface';

const { sin, cos, PI } = Math;

/** One sound wave from the left speaker's lips to the right speaker's. */
export function traceVoice(left: Speaker, right: Speaker, phase: number, t: number): string {
  const start = left.x - 9;
  const width = right.x - left.x + 18;
  let wave = '';
  let x0 = start;
  let y0 = left.y;
  for (let i = 1; i <= 5; i++) {
    const u = i / 5;
    const x1 = start + width * (u + 0.12 * sin(PI * u) * sin(phase - 3 * u));
    const y1 = lerp(left.y, right.y, u) + 29 * sin(PI * u) * cos(phase * 2 - u * TAU);
    const swing = 99 + 78 * cos(phase * 1.54 - u * TAU - 0.45 * t);
    const height = (1 - 1.92 * t) * (i % 2 ? -1 : 1) * swing;
    const handle = (x1 - x0) * 0.32;
    wave += `C${formatPoint(x0 + handle, y0 + height)} ${formatPoint(x1 - handle, y1 + height)} ${formatPoint(x1, y1)}`;
    x0 = x1;
    y0 = y1;
  }
  return wave;
}
