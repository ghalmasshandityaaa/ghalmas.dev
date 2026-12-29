import { at } from '@shared/lib/at';
import { clamp } from '@shared/math/clamp';
import { lerp } from '@shared/math/lerp';
import { smoothStep } from '@shared/math/smooth-step';
import { CLOSING_PRICES } from '../../../constants/closing-prices.constant';
import type { Candle } from '../../../interfaces/candle.interface';
import type { MarketView } from '../../../interfaces/market-view.interface';
import { marketX } from './market-x';
import { marketY } from './market-y';

const { min, max } = Math;

/** Each candle unfolds from the price line as the plate scrolls in, and narrows at the edges. */
export function getCandle(view: MarketView, index: number): Candle {
  const { start, layout, progress } = view;
  const { candles, swing } = layout;
  const age = (index - start) / candles;
  const unfolded = smoothStep((progress - 0.1 - 0.22 * age) / 0.16);
  const from = max(index, start);
  const slot = min(index + 1, start + candles) - from;
  const time = index + 0.5;
  const close = marketY(view, time, at(CLOSING_PRICES, index));
  const open = marketY(view, time - 1, at(CLOSING_PRICES, index - 1));
  const size = unfolded * clamp(slot * 1.6, 0, 1);
  const unfold = (y: number): number => lerp(close, y, size);
  const width = (marketX(view, 1) - marketX(view, 0)) * slot * 0.62;
  const shadow = swing * (0.6 + 0.4 * age);
  return {
    x: marketX(view, from + slot / 2) - width / 2,
    width,
    top: unfold(min(open, close)),
    bottom: unfold(max(open, close)),
    high: unfold(min(open, close) - shadow * (0.35 + ((index * 7) % 5) * 0.22)),
    low: unfold(max(open, close) + shadow * (0.35 + ((index * 3) % 5) * 0.22)),
    falls: open < close,
  };
}
