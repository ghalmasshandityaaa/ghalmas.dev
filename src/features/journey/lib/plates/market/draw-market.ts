import { formatPoint } from '@shared/svg/format-point';
import { nodeAt } from '@shared/svg/node-at';
import { CLOSING_PRICES } from '../../../constants/closing-prices.constant';
import { MOVING_AVERAGES } from '../../../constants/moving-averages.constant';
import type { Drawing } from '../../../interfaces/drawing.interface';
import type { MarketLayout } from '../../../interfaces/market-layout.interface';
import { getMarketView } from './get-market-view';
import { marketTime } from './market-time';
import { marketX } from './market-x';
import { marketY } from './market-y';
import { priceAt } from './price-at';
import { traceAverage } from './trace-average';
import { traceCandles } from './trace-candles';
import { tracePriceLine } from './trace-price-line';
import { traceScale } from './trace-scale';
import { traceVolume } from './trace-volume';

/** A candlestick chart whose price line is the thread; the bead is the last processed price. */
export function drawMarket(layout: MarketLayout, progress: number, rust: number): Drawing {
  const view = getMarketView(layout, progress, rust);
  const now = marketTime(view);
  let ink = traceCandles(view) + traceVolume(view) + traceScale(view);
  for (const average of MOVING_AVERAGES) ink += traceAverage(view, average);
  return {
    ink,
    thread: tracePriceLine(view),
    dots: '',
    bead: nodeAt(formatPoint(marketX(view, now), marketY(view, now, priceAt(CLOSING_PRICES, now)))),
  };
}
