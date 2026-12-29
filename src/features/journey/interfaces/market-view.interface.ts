import type { MarketLayout } from './market-layout.interface';

/** The slice of the price history on screen, and how much of it the engine has processed. */
export interface MarketView {
  readonly layout: MarketLayout;
  readonly progress: number;
  /** First visible moment, counted in candles. */
  readonly start: number;
  /** Everything left of this x has been processed. */
  readonly front: number;
}
