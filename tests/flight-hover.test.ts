import { expect, test } from 'bun:test';
import { parallax } from '@features/flight/render/camera';
import { breeze, Star } from '@features/flight/render/star';

const view = { width: 390, height: 844, time: 2 };

test('camera drift eases into the pointer, reverses smoothly and settles on release', () => {
  const drift = parallax();
  const point = { x: view.width, y: view.height, force: 1 };
  const peak = drift(point, view, 0.5).x;
  expect(peak).toBeGreaterThan(0);
  point.x = 0;
  const turn = drift(point, view, 1 / 60).x;
  expect(turn).toBeGreaterThan(0);
  expect(turn).toBeLessThan(peak);
  expect(drift(point, view, 1).x).toBeCloseTo(-peak, 1);
  point.force = 0;
  expect(drift(point, view, 2).x).toBeCloseTo(0);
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

test('hover dims nearby ink without erasing the next letter or the rest of a small screen', () => {
  for (const [width, height, edge] of [
    [1440, 900, 58],
    [390, 844, 38],
  ] as const) {
    const stir = breeze({ x: 0, y: 0, force: 1 }, { width, height, time: 1 }, 0.1);
    const center = new Star(13);
    const nearby = new Star(14);
    const distant = new Star(15);
    center.light = nearby.light = distant.light = 1;
    nearby.x = edge / 2;
    distant.x = edge;
    stir(center);
    stir(nearby);
    stir(distant);
    expect(center.light).toBeLessThan(0.15);
    expect(nearby.light).toBeGreaterThan(center.light);
    expect(nearby.light).toBeLessThan(1);
    expect(distant).toMatchObject({ x: edge, y: 0, light: 1 });
  }
});
