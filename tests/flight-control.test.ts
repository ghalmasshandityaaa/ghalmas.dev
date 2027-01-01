import { expect, test } from 'bun:test';
import { follow, seek } from '@features/flight/control/track';
import { ending, landing } from '@features/flight/ending';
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

test('planet aligns to the anchor, grove to sticky release and tide to the document bottom', () => {
  const route = [...clouds, ...clouds.slice(1, 3), ...ending(10).clouds];
  const positions = [...stops, 4300, 5350, ...landing(6383.125, 2024, 924, 9339)];
  const progress = (y: number) => {
    const shot = seek(route, positions, y);
    return shot.leg + shot.mix;
  };
  expect(progress(6383.125)).toBe(6);
  expect(progress(7483.125)).toBe(7);
  expect(progress(8415)).toBe(8);
  expect(progress(6933.125)).toBe(6.5);
  expect(progress(6382)).toBeLessThan(6);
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
