import { roundTenth } from '@shared/math/round-tenth';
import { formatPoint } from '@shared/svg/format-point';
import type { MarketView } from '../../../interfaces/market-view.interface';
import { getCandle } from './get-candle';
import { traceHatching } from './trace-hatching';

/** Unprocessed candles stay hollow; the engraving fills in up to the front. */
export function traceCandles(view: MarketView): string {
  const { start, front, layout } = view;
  let ink = '';
  for (let i = Math.floor(start); i < start + layout.candles; i++) {
    const candle = getCandle(view, i);
    const { x, width, top, bottom, high, low } = candle;
    const middle = x + width / 2;
    ink +=
      `M${formatPoint(middle, high)}V${roundTenth(top)}M${formatPoint(middle, bottom)}V${roundTenth(low)}` +
      `M${formatPoint(x, top)}h${roundTenth(width)}V${roundTenth(bottom)}h${roundTenth(-width)}z` +
      traceHatching(candle, front);
  }
  return ink;
}
