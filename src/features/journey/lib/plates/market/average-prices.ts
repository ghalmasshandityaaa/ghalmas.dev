import { lerp } from '@shared/math/lerp';
import { CLOSING_PRICES } from '../../../constants/closing-prices.constant';

/** Exponential moving average of the closing prices. */
export function averagePrices(period: number): readonly number[] {
  let average = 0;
  return CLOSING_PRICES.map((price) => (average = lerp(average, price, 2 / (period + 1))));
}
