import { lerp } from '@shared/math/lerp';
import { CHART_EDGES } from '../../../constants/chart-edges.constant';
import { FRONT_SOFTNESS } from '../../../constants/front-softness.constant';
import type { MarketLayout } from '../../../interfaces/market-layout.interface';
import type { MarketView } from '../../../interfaces/market-view.interface';

/** The plate shows minute 4: Rust has finished, .NET is at most 4/15 of the way. */
export function getMarketView(layout: MarketLayout, progress: number, rust: number): MarketView {
  const { left, right } = CHART_EDGES;
  return {
    layout,
    progress,
    start: 1 + 6 * progress,
    front: lerp(lerp(left, right, 4 / 15), right + FRONT_SOFTNESS, rust),
  };
}
