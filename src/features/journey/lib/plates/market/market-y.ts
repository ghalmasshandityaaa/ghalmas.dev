import { lerp } from '@shared/math/lerp';
import { smoothStep } from '@shared/math/smooth-step';
import type { MarketView } from '../../../interfaces/market-view.interface';

/** Height of a price movement around the trend, `lag` candles behind it. */
export function marketY(view: MarketView, time: number, price: number, lag = 0): number {
  const { candles, low, high, climbStart, climbEnd, swing } = view.layout;
  const u = (time - view.start) / candles;
  const climb = smoothStep((u - lag / candles - climbStart) / (climbEnd - climbStart));
  return lerp(low, high, climb) - price * swing * (0.6 + 0.4 * u);
}
