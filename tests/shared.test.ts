import { describe, expect, test } from 'bun:test';
import { at } from '@shared/lib/at';
import { clamp } from '@shared/math/clamp';

describe('shared helpers', () => {
  test('at returns falsy items and rejects missing indexes', () => {
    expect(at([0], 0)).toBe(0);
    expect(() => at([0], 1)).toThrow(RangeError);
    expect(() => at([0], -1)).toThrow(RangeError);
  });

  test('clamp', () => {
    expect([clamp(-1, 0, 1), clamp(0.5, 0, 1), clamp(2, 0, 1)]).toEqual([0, 0.5, 1]);
  });
});
