import { formatPoint } from '@shared/svg/format-point';
import { CHART_EDGES } from '../../../constants/chart-edges.constant';
import { CLOSING_PRICES } from '../../../constants/closing-prices.constant';
import type { MarketView } from '../../../interfaces/market-view.interface';
import { marketX } from './market-x';
import { marketY } from './market-y';
import { priceAt } from './price-at';

/** Down the right margin to the latest price, back through the session and out at the left. */
export function tracePriceLine(view: MarketView): string {
  const { start, layout } = view;
  const end = start + layout.candles;
  const y = (time: number): number => marketY(view, time, priceAt(CLOSING_PRICES, time));
  const last = y(end);
  const first = y(start);
  let line =
    `M940 0L${formatPoint(940, last - 30)}` +
    `Q${formatPoint(940, last)} ${formatPoint(CHART_EDGES.right, last)}`;
  for (let time = Math.ceil(end - 0.5) - 0.5; time > start; time--) {
    line += `L${formatPoint(marketX(view, time), y(time))}`;
  }
  return (
    `${line}L${formatPoint(CHART_EDGES.left, first)}` +
    `Q${formatPoint(60, first)} ${formatPoint(60, first + 20)}L60 ${layout.height}`
  );
}
