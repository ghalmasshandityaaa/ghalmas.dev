import { at } from '@shared/lib/at';
import { CLOSING_PRICES } from '../constants/closing-prices.constant';

export const period = CLOSING_PRICES.length;

function closingY(index: number) {
  const phase = (index / period) * Math.PI * 2;
  return 207 + 91 * Math.cos(phase) - 32 * Math.sin(phase * 3) + 22 * at(CLOSING_PRICES, index);
}

interface Candle {
  high: number;
  low: number;
  open: number;
  close: number;
  volume: number;
}

/** Screen coordinates increase downwards. The opening quote belongs to the preceding candle. */
export function candle(index: number): Candle {
  const i = index % period;
  const open = closingY((i + period - 1) % period);
  const close = closingY(i);
  return {
    open,
    close,
    high: Math.min(open, close) - 9 - ((i * 17) % 34),
    low: Math.max(open, close) + 12 + ((i * 31) % 27),
    volume: 8 + Math.abs(open - close) * 0.7 + ((i * 13) % 21),
  };
}
