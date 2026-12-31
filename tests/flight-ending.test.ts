import { expect, test } from 'bun:test';
import { animateEnding } from '@features/flight/ending';
import { stipple } from '@features/flight/ending/stipple';
import type { Cloud } from '@features/flight/types';

function cloud(kind: Cloud['kind'], count: number): Cloud {
  return {
    kind,
    box: { x: 0, y: 0, width: 400, height: 300 },
    points: new Float32Array(count * 4),
  };
}

test('more particles preserve the light and negative space of each diagram pin', () => {
  const pins = [
    { x: 100, y: 180, radius: 1, light: 0.35, accent: 0 },
    { x: 300, y: 90, radius: 1.4, light: 1, accent: 1 },
  ];
  function sample(count: number) {
    const pose = cloud('diagram', count);
    stipple(pose, pins, 2);
    let ivory = 0;
    let accent = 0;
    pose.points.forEach((x, index, values) => {
      if (index % 4) return;
      const focus = values[index + 3] === 1;
      expect(Math.abs(x * pose.box.width - (focus ? 300 : 100))).toBeLessThan(1.4);
      const light = values[index + 2] ?? 0;
      if (focus) accent += light;
      else ivory += light;
    });
    return { ivory, accent };
  }
  const sparse = sample(29);
  const dense = sample(157);
  expect(sparse.accent).toBeGreaterThan(sparse.ivory);
  expect(dense.accent).toBeCloseTo(sparse.accent);
  expect(dense.ivory).toBeCloseTo(sparse.ivory);
});

test('wave positions retrace exactly after a seek, including an incomplete last row', () => {
  const tide = cloud('tide', 997);
  tide.points.fill(NaN);
  animateEnding(tide, 2);
  const before = tide.points.slice();
  expect(before.every((value) => value >= 0 && value <= 1)).toBeTrue();
  animateEnding(tide, 4);
  expect(tide.points.some((value, i) => Math.abs(value - (before[i] ?? 0)) > 0.1)).toBeTrue();
  animateEnding(tide, 2);
  expect(tide.points).toEqual(before);
});
