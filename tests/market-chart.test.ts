import { expect, test } from 'bun:test';
import { candle, period } from '@features/journey/lib/candle';

test('the moving market strip joins its duplicate without jumping or dropping a quote', () => {
  for (let index = 0; index < period; index++) {
    expect(candle(index).close).toBe(candle(index + 1).open);
    expect(candle(index)).toEqual(candle(index + period));
  }
});

test('the wicks surround both body ends on up and down ticks', () => {
  for (let index = 0; index < period; index++) {
    const { high, low, open, close } = candle(index);
    expect(high).toBeLessThan(Math.min(open, close));
    expect(low).toBeGreaterThan(Math.max(open, close));
  }
});
