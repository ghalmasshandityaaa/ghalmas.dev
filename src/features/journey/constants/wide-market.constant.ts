import type { MarketLayout } from '../interfaces/market-layout.interface';

/** Runs low beneath the copy, then climbs into the free column beside it. */
export const WIDE_MARKET: MarketLayout = {
  height: 640,
  candles: 28,
  low: 492,
  high: 120,
  climbStart: 0.4,
  climbEnd: 0.96,
  swing: 32,
  averageStep: 2,
  base: 590,
  volume: 190,
};
