import { formatPoint } from '@shared/svg/format-point';
import type { MarketView } from '../../../interfaces/market-view.interface';
import type { MovingAverage } from '../../../interfaces/moving-average.interface';
import { marketTime } from './market-time';
import { marketX } from './market-x';
import { marketY } from './market-y';
import { priceAt } from './price-at';

/** A smooth curve up to the last processed price, sampled at fixed candles so it never shimmers. */
export function traceAverage(view: MarketView, { lag, values }: MovingAverage): string {
  const { start, layout } = view;
  const { averageStep } = layout;
  const end = marketTime(view);
  const y = (time: number): number => marketY(view, time, priceAt(values, time), lag);
  let x0 = marketX(view, start);
  let y0 = y(start);
  let line = `M${formatPoint(x0, y0)}`;
  for (let i = Math.floor(start / averageStep) + 1; ; i++) {
    const time = Math.min(i * averageStep, end);
    const x1 = marketX(view, time);
    const y1 = y(time);
    line += `Q${formatPoint(x0, y0)} ${formatPoint((x0 + x1) / 2, (y0 + y1) / 2)}`;
    if (time === end) return `${line}L${formatPoint(x1, y1)}`;
    x0 = x1;
    y0 = y1;
  }
}
