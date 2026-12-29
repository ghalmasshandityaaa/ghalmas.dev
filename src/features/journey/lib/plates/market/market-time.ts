import { CHART_EDGES } from '../../../constants/chart-edges.constant';
import type { MarketView } from '../../../interfaces/market-view.interface';

/** The last processed moment, counted in candles. */
export function marketTime({ front, start, layout }: MarketView): number {
  const { left, right } = CHART_EDGES;
  return start + (layout.candles * (Math.min(front, right) - left)) / (right - left);
}
