import { expect, test } from 'bun:test';
import { animateEnding } from '@features/flight/ending/tide';
import { paths } from '@features/flight/render/path';
import { Star } from '@features/flight/render/star';
import type { Cloud } from '@features/flight/types';
import { at } from '@shared/lib/at';

const count = 1536;
const frame = paths(count);
const view = { width: 390, height: 844, time: 2 };
const kinds: Cloud['kind'][] = ['hero', 'market', 'payments', 'warehouse', 'meeting', 'wages'];
const poses = kinds.map<Cloud>((kind, index) => {
  const cloud = {
    kind,
    points: new Float32Array(count * 4),
    box: { x: 20, y: 250 - index * 15, width: 320, height: 300 },
    lens: { x: 120, y: 70, width: 20 },
  };
  for (let i = 0; i < count; i++) cloud.points.set([i / count, 0.75, 0.5, 1], i * 4);
  return cloud;
});
const sea: Cloud = { ...at(poses, 0), points: new Float32Array(count * 4), kind: 'tide' };
animateEnding(sea, view.time);
poses.push(sea, sea, sea);

function layers(leg: number, mix: number) {
  const shot = { from: at(poses, leg), to: at(poses, leg + 1), leg, mix };
  const { sky, land, subject } = frame(view, shot);
  return [sky, land, subject];
}

function project(leg: number, mix: number, index: number) {
  return layers(leg, mix).map((place) => {
    if (!place) return;
    const dot = new Star(index);
    place(dot, index * 4);
    return dot;
  });
}

test('adjacent legs share each projection, from the first work signal to the grove', () => {
  for (let leg = 1; leg <= 7; leg++) {
    if (leg <= 5) expect(project(leg, 0, 1)[2]?.light).toBeGreaterThan(0);
    for (const i of [1, 9, 840]) expect(project(leg, 0, i)).toEqual(project(leg - 1, 1, i));
  }
});

test('the glint sits on the lens and the portrait expands around it', () => {
  const dot = new Star(1);
  layers(0, 0)[2]?.(dot, 4);
  expect(Math.abs(dot.x - 120)).toBeLessThan(10);
  expect(Math.abs(dot.y - 320)).toBeLessThan(3);
  expect(dot.accent).toBe(1);
  expect(project(0, 0.18, 2)[2]?.y).toBeGreaterThan(475);
});

test('the sky and the grove are continuous across both sides of the blend', () => {
  for (const p of [0.4, 5.98, 6.3, 6.4, 6.5, 6.52, 7.2]) {
    const leg = Math.floor(p);
    // A stone, a rock and a grain of haze.
    for (const index of [14, 840, 1400]) {
      const [a, b] = [-1e-7, 1e-7].map((step) => project(leg, p - leg + step, index)[leg ? 1 : 0]);
      if (!a || !b) throw new Error('Missing projection');
      expect(a.light).toBeCloseTo(b.light, 4);
      // Grains may change places only while they are dark.
      if (a.light > 1e-4) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.01);
    }
  }
});

test('the shared sky, planet, grove and tide stay lit between stops and retrace on reverse', () => {
  const before = project(6, 0.58, 12);
  const dot = new Star(1);
  for (const p of [
    0.42, 0.65, 1.5, 3, 5.35, 5.7, 5.98, 6.3, 6.4, 6.5, 6.58, 6.92, 7.2, 7.65, 7.85,
  ]) {
    let lit = 0;
    layers(Math.floor(p), p % 1).forEach((place) => {
      if (!place) return;
      for (let i = 0; i < count; i++) {
        place(dot, i * 4);
        const { x, y, light } = dot;
        if (x > 0 && x < view.width && y > 0 && y < view.height && light > 0.05) lit++;
      }
    });
    expect(lit).toBeGreaterThan(5);
  }
  expect(project(6, 0.58, 12)).toEqual(before);
});
