import { describe, expect, test } from 'bun:test';
import { at } from '@shared/lib/at';
import { clamp } from '@shared/math/clamp';
import { lerp } from '@shared/math/lerp';
import { formatPoint } from '@shared/svg/format-point';

describe('shared helpers', () => {
  test('at returns falsy items and rejects missing indexes', () => {
    expect(at([0], 0)).toBe(0);
    expect(() => at([0], 1)).toThrow(RangeError);
    expect(() => at([0], -1)).toThrow(RangeError);
  });

  test('clamp and lerp', () => {
    expect([clamp(-1, 0, 1), clamp(0.5, 0, 1), clamp(2, 0, 1)]).toEqual([0, 0.5, 1]);
    expect(lerp(10, 20, 0.25)).toBe(12.5);
  });

  test('formatPoint rounds both coordinates to a tenth', () => {
    expect(formatPoint(1.25, -0.04)).toBe('1.3 0');
  });
});
