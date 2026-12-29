import { at } from '@shared/lib/at';
import { lerp } from '@shared/math/lerp';

/** Reads a series between two candles; a candle's value sits at the middle of its slot. */
export function priceAt(series: readonly number[], time: number): number {
  const index = Math.floor(time - 0.5);
  return lerp(at(series, index), at(series, index + 1), time - 0.5 - index);
}
