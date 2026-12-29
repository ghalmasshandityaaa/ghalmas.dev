export interface MovingAverage {
  /** How many candles the average trails the trend by. */
  readonly lag: number;
  readonly values: readonly number[];
}
