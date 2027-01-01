import { describe, expect, test } from 'bun:test';
import type { Path } from '@features/flight/render/project';
import { Star } from '@features/flight/render/star';
import { launch } from '@features/inquiry/scripts/mood';
import { onLand } from '@features/inquiry/shapes/coast';
import { hush, pinned } from '@features/inquiry/shapes/layout';

describe('contact motion and layout', () => {
  test('sending breaks the flock apart and rebuilds it exactly where it was', () => {
    expect(launch(0)).toEqual({ away: 0, built: 1 });
    expect(launch(0.34).built).toBe(0);
    expect(launch(0.7).built).toBeGreaterThan(0.4);
    expect(launch(Infinity)).toEqual({ away: 0, built: 1 });
  });

  test('copy stays readable over the art', () => {
    const lit: Path = (dot) => {
      dot.light = 1;
    };
    const area = { left: 100, top: 100, right: 300, bottom: 300 };
    const light = (x: number, y: number) => {
      const dot = new Star(1);
      dot.x = x;
      dot.y = y;
      hush(lit, area)(dot, 0);
      return dot.light;
    };
    expect(light(200, 200)).toBeCloseTo(0.1);
    expect(light(328, 200)).toBeGreaterThan(0.4);
    expect(light(600, 200)).toBe(1);
  });

  test('a shape holds still while its section is pinned and then leaves with it', () => {
    expect(pinned({ top: 300, bottom: 1800 }, 900)).toBe(300);
    expect(pinned({ top: -300, bottom: 1200 }, 900)).toBe(0);
    expect(pinned({ top: -1000, bottom: 500 }, 900)).toBe(-400);
  });

  test('the coastlines put known places on the right side of the shore', () => {
    for (const [lon, lat] of [
      [106.8, -6.2],
      [134, -25],
      [100, 35],
      [20, 0],
    ] as const) {
      expect(onLand(lon, lat)).toBe(true);
    }
    // Java Sea, Indian Ocean, Caspian Sea, Pacific
    for (const [lon, lat] of [
      [110, -5],
      [80, -20],
      [51, 42],
      [170, 20],
    ] as const) {
      expect(onLand(lon, lat)).toBe(false);
    }
  });
});
