import { lerp } from '@shared/math/lerp';
import { CHART_EDGES } from '../../../constants/chart-edges.constant';
import type { MarketView } from '../../../interfaces/market-view.interface';

/** Horizontal position of a moment, counted in candles. */
export function marketX({ layout, start }: MarketView, time: number): number {
  return lerp(CHART_EDGES.left, CHART_EDGES.right, (time - start) / layout.candles);
}
