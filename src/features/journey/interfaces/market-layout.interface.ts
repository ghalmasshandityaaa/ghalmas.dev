/** How the chart is composed on a plate, in viewBox units. */
export interface MarketLayout {
  readonly height: number;
  /** Candles across the visible window. */
  readonly candles: number;
  /** Trend line at the oldest and at the latest price. */
  readonly low: number;
  readonly high: number;
  /** Part of the window in which the trend climbs, from 0 to 1. */
  readonly climbStart: number;
  readonly climbEnd: number;
  /** Height of one unit of price movement around the trend. */
  readonly swing: number;
  /** Candles between two samples of a moving average. */
  readonly averageStep: number;
  /** Foot of the volume lines, and the longest of them. */
  readonly base: number;
  readonly volume: number;
}
