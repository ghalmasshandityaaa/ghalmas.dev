/** One candle as drawn: its body, and the shadows that reach the high and the low. */
export interface Candle {
  readonly x: number;
  readonly width: number;
  readonly top: number;
  readonly bottom: number;
  readonly high: number;
  readonly low: number;
  readonly falls: boolean;
}
