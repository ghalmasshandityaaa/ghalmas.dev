import { formatPoint } from '@shared/svg/format-point';
import { roundTenth } from '@shared/math/round-tenth';
import type { Candle } from '../../../interfaces/candle.interface';
import { getInked } from './get-inked';

/** Fills a candle with upright lines from the top as the engine reaches it: dense for a fall. */
export function traceHatching({ x, width, top, bottom, falls }: Candle, front: number): string {
  const lines = falls ? 10 : 4;
  let ink = '';
  for (let i = 1; i < lines; i++) {
    const lineX = x + (width * i) / lines;
    const inked = getInked(front, lineX);
    if (inked) ink += `M${formatPoint(lineX, top)}v${roundTenth((bottom - top) * inked)}`;
  }
  return ink;
}
