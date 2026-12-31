import { expect, test } from 'bun:test';
import { path } from '@features/flight/render/path';
import { breeze, Star } from '@features/flight/render/star';
import type { Cloud } from '@features/flight/types';

const view = { width: 390, height: 844, time: 2 };
const pose: Cloud = {
  kind: 'diagram',
  points: new Float32Array([0.2, 0.3, 1, 0, 0.7, 0.3, 1, 0, 0.25, 0.75, 0.5, 1]),
  box: { x: 20, y: 250, width: 320, height: 400 },
  lens: { x: 120, y: 70, width: 20 },
};
const other = { ...pose, box: { ...pose.box, y: 950 } };

function project(leg: number, mix: number, index: number, reverse = false): Star {
  const from = reverse ? other : pose;
  const to = reverse ? pose : other;
  const dot = new Star(index);
  path({ leg, mix, from, to }, view)(dot, index * 4);
  return dot;
}

test('adjacent legs share the exact pose, including the pulse and Earth', () => {
  for (let leg = 1; leg <= 12; leg++) {
    for (const i of [0, 1, 2]) {
      expect(project(leg, 0, i)).toEqual(project(leg - 1, 1, i, true));
    }
    expect(project(leg, 0, 2)).toMatchObject({ x: 100, y: 550, light: 0.5, accent: 1 });
  }
});

test('the glint sits on the measured lens, then expands as the camera pushes in', () => {
  const glint = project(0, 0, 1);
  expect(Math.abs(glint.x - 120)).toBeLessThan(10);
  expect(Math.abs(glint.y - 320)).toBeLessThan(3);
  expect(glint.accent).toBe(1);
  expect(project(0, 0.1, 2).y).toBeGreaterThan(project(0, 0, 2).y);
});

test('the leading signal stays connected through the camera cuts', () => {
  for (const [leg, edge] of [
    [0, 0.38],
    [0, 0.65],
    [2, 0.35],
    [5, 0.61],
    [6, 0.5],
  ] as const) {
    const a = project(leg, edge - 1e-7, 1);
    const b = project(leg, edge + 1e-7, 1);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.01);
    expect(a.light).toBeGreaterThan(0);
  }
});

test('packets run in the gutter between live diagrams and settle on the next model', () => {
  expect(project(8, 0.09, 1)).toEqual(project(8, 0, 1));
  expect(project(8, 0.91, 1)).toEqual(project(8, 1, 1));
  const packet = project(8, 0.5, 1);
  expect(packet.x).toBeLessThan(pose.box.x);
  expect(packet.y).toBeGreaterThan(pose.box.y + pose.box.height);
  expect(packet.light).toBeGreaterThan(0);
});

test('the pointer clears even the exact center, stirs held dots and leaves a fading wake', () => {
  const dot = new Star(27);
  const hover = (force: number, time: number, x = 0) => {
    dot.x = x;
    dot.y = 0;
    breeze({ x: 0, y: 0, force }, { ...view, time }, 0.1)(dot);
    return Math.hypot(dot.dx, dot.dy);
  };
  expect(hover(1, 0, 120)).toBe(0);
  const neighbor = new Star(9);
  neighbor.x = 20;
  breeze({ x: 0, y: 0, force: 1 }, view, 0.1)(neighbor);
  expect(neighbor.x).toBeGreaterThan(20);
  expect(hover(1, 0.1)).toBeGreaterThan(0);
  const angle = Math.atan2(dot.dy, dot.dx);
  const peak = hover(1, 1);
  expect(Math.atan2(dot.dy, dot.dx)).not.toBeCloseTo(angle);
  const wake = hover(0, 1.1);
  expect(wake).toBeGreaterThan(0);
  expect(wake).toBeLessThan(peak);
  for (let i = 0; i < 20; i++) hover(0, 1.2 + 0.1 * i);
  expect(Math.hypot(dot.dx, dot.dy)).toBeLessThan(0.001);
});
