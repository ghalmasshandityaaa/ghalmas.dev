import { expect, test } from 'bun:test';
import { follow, seek } from '@features/flight/control/track';
import type { Cloud } from '@features/flight/types';

const kinds: Cloud['kind'][] = ['hero', 'market', 'payments', 'warehouse'];
const clouds: Cloud[] = kinds.map((kind) => ({
  kind,
  box: { x: 0, y: 0, width: 1, height: 1 },
  points: new Float32Array(4),
}));
const stops = [0, 1695.5, 2700, 3280];

test('uneven document stops preserve particle identity on chapter jumps and reversal', () => {
  const arrival = seek(clouds, stops, 2699.9);
  const departure = seek(clouds, stops, 2700);
  expect(arrival.to).toBe(departure.from);
  expect(departure.from.kind).toBe('payments');
  expect(departure.mix).toBe(0);
  expect(seek(clouds, stops, 2990).mix).toBe(0.5);
  expect(seek(clouds, stops, 2197.75).mix).toBe(0.5);
});

test('elastic scrolling and a taller-than-viewport introduction hold the endpoints', () => {
  expect(seek(clouds, stops, -42).mix).toBe(0);
  expect(seek(clouds, [175, ...stops.slice(1)], 150).mix).toBe(0);
  expect(seek(clouds, stops, 3520).mix).toBe(1);
});

test('camera easing is refresh-rate independent but never drags through skipped sections', () => {
  const half = follow(0, 200, 1 / 120, 800);
  expect(half).toBeGreaterThan(0);
  expect(half).toBeLessThan(200);
  expect(follow(half, 200, 1 / 120, 800)).toBeCloseTo(follow(0, 200, 1 / 60, 800));
  const pageDown = follow(0, 800, 1 / 60, 800);
  expect(pageDown).toBeGreaterThan(0);
  expect(pageDown).toBeLessThan(800);
  expect(follow(800, 0, 1 / 60, 800)).toBeCloseTo(800 - pageDown);
  expect(follow(3000, 0, 1 / 60, 800)).toBe(0);
  expect(follow(0, 3000, 1 / 60, 800)).toBe(3000);
});
