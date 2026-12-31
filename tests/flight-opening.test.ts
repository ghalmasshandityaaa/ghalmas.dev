import { expect, test } from 'bun:test';
import { order, sample } from '@features/flight/opening/ink';
import { animate, type Subject } from '@features/flight/opening/motion';
import { place } from '@features/flight/opening/print';

test('only visible ink becomes dots, weighted by the mask and retaining the accent tint', () => {
  const data = new Uint8ClampedArray([
    255, 255, 255, 255, 255, 255, 255, 0, 0, 0, 0, 255, 179, 255, 56, 128,
  ]);
  const frame: ImageData = { data, width: 4, height: 1, colorSpace: 'srgb' };
  const layer = sample(frame, order(240, 17));
  const points = new Float32Array(layer.dots.length);
  place({ kind: 'hero', points, box: { x: 0, y: 0, width: 400, height: 100 } }, layer);
  let accent = 0;
  for (let i = 0; i < points.length; i += 4) {
    const x = points[i] ?? 0;
    expect(points[i + 2]).toBeGreaterThan(0);
    if (x < 0.25) expect(points[i + 3]).toBe(0);
    else {
      expect(x).toBeGreaterThanOrEqual(0.75);
      expect(points[i + 3]).toBeCloseTo(1);
      accent++;
    }
  }
  expect(Math.abs(accent - 80)).toBeLessThanOrEqual(1);
});

test('the market mask reveals the next quote and scrubbing restores the original tape', () => {
  const points = new Float32Array(8);
  const subject: Subject = {
    cloud: { kind: 'market', points, box: { x: 0, y: 0, width: 760, height: 560 } },
    moving: {
      slots: new Uint32Array([4, 0]),
      dots: new Float32Array([0.4, 0.5, 1, 0, 0.9, 0.3, 1, 0]),
      coverage: 0.01,
    },
    span: 960 / 760,
  };
  place(subject.cloud, subject.moving);
  animate(subject, 0);
  const initial = points.slice();
  expect(initial[6]).toBe(1);
  expect(initial[2]).toBe(0);
  animate(subject, 26);
  expect(points[2]).toBe(1);
  expect(points[6]).toBe(0);
  expect(points[0]).toBeCloseTo(initial[4] ?? 0);
  animate(subject, 52);
  expect(points).toEqual(initial);
  animate(subject, 0);
  expect(points).toEqual(initial);
});
