import type { MovingAverage } from '../interfaces/moving-average.interface';
import { averagePrices } from '../lib/plates/market/average-prices';
import { AVERAGE_PERIODS } from './average-periods.constant';

export const MOVING_AVERAGES: readonly MovingAverage[] = AVERAGE_PERIODS.map((period) => ({
  lag: period / 2,
  values: averagePrices(period),
}));
