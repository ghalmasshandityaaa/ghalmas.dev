import { expect, test } from 'bun:test';
import { journey, swap, work } from '@features/flight/render/journey';
import { Star } from '@features/flight/render/star';
import type { Cloud } from '@features/flight/types';

const count = 1536;
const view = { width: 1440, height: 900, time: 2 };

function print(kind: Cloud['kind'], y: number): Cloud {
  const points = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) points.set([i / count, y, 0.5, 1], i * 4);
  return { kind, points, box: { x: 620, y: 150, width: 760, height: 560 } };
}

const from = print('market', 0.75);
const to = print('payments', 0.3);

function pose(leg: number, mix: number, index: number): Star {
  const dot = new Star(index);
  journey(view, { leg, mix, from, to })(dot, index * 4);
  return dot;
}

test('a print hands its grains to the next one only once all of them are loose', () => {
  for (const leg of [1, 2, 3, 4]) {
    for (let index = 0; index < count; index++) {
      const a = pose(leg, swap - 1e-7, index);
      const b = pose(leg, swap, index);
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.01);
      expect(a.light).toBeCloseTo(b.light, 3);
      expect(a.accent).toBeCloseTo(b.accent, 3);
    }
  }
});

test('halfway there some grains hold the next outline while most are still on their way', () => {
  for (const leg of [1, 2, 3, 4]) {
    const whole = work(leg + 1, to, view, -0.5);
    let landed = 0;
    for (let index = 0; index < count; index++) {
      const dot = pose(leg, 0.5, index);
      const end = new Star(index);
      whole(end, index * 4);
      if (Math.hypot(dot.x - end.x, dot.y - end.y) < 8) landed++;
    }
    expect(landed).toBeGreaterThan(count * 0.02);
    expect(landed).toBeLessThan(count * 0.5);
  }
});
