import type { MarketLayout } from '../interfaces/market-layout.interface';

/** Fewer, broader candles that use the full height of a small plate. */
export const NARROW_MARKET: MarketLayout = {
  height: 900,
  candles: 15,
  low: 520,
  high: 200,
  climbStart: 0.1,
  climbEnd: 1,
  swing: 74,
  averageStep: 1,
  base: 800,
  volume: 250,
};
