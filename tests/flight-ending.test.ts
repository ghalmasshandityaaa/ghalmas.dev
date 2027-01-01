import { expect, test } from 'bun:test';
import { animateEnding } from '@features/flight/ending/tide';
import { Star } from '@features/flight/render/star';
import { tide } from '@features/flight/render/wave';
import type { Cloud } from '@features/flight/types';

const sea: Cloud = {
  kind: 'tide',
  box: { x: 0, y: 0, width: 400, height: 300 },
  points: new Float32Array(997 * 4),
};

test('wave positions retrace exactly after a seek, including an incomplete last row', () => {
  sea.points.fill(NaN);
  animateEnding(sea, 2);
  const before = sea.points.slice();
  expect(before.every((value) => value >= 0 && value <= 1)).toBeTrue();
  animateEnding(sea, 4);
  expect(sea.points.some((value, i) => Math.abs(value - (before[i] ?? 0)) > 0.1)).toBeTrue();
  animateEnding(sea, 2);
  expect(sea.points).toEqual(before);
});

test('the tide swells from a full-width horizon into the measured footer', () => {
  animateEnding(sea, 2);
  const view = { width: 400, height: 540, time: 2 };
  function wave(mix: number) {
    const dot = new Star(0);
    tide(sea, view, mix)(dot, 0);
    return dot;
  }
  expect(wave(0.2)).toMatchObject({ y: 270, light: 0 });
  const end = wave(1);
  const middle = wave(0.6);
  // Never narrower than the finished wave, so no cut ends show mid-screen.
  expect(wave(0.2).x).toBe(end.x);
  expect(middle.x).toBe(end.x);
  expect(Math.abs(middle.y - 270)).toBeLessThan(Math.abs(end.y - 270));
  expect(middle.light).toBeGreaterThan(0);
  expect(end.x).toBeCloseTo(Number(sea.points[0]) * 400);
  expect(end.y).toBeCloseTo(Number(sea.points[1]) * 300);
  expect(wave(0.6)).toEqual(middle);
});
