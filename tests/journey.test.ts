import { expect, test } from 'bun:test';
import { journey, work } from '@features/flight/render/journey';
import { Star } from '@features/flight/render/star';
import type { Cloud } from '@features/flight/types';
import { pose } from '@features/journey/lib/pose';

test('a jump lands on one fully visible scene, with time to read before the next cut', () => {
  for (const offset of [-0.12, 0, 0.12]) {
    expect(pose(offset).copy).toBe(1);
    expect(pose(offset).art).toBe(1);
    for (const other of [-1, 1]) {
      expect(pose(offset + other).copy).toBe(0);
      expect(pose(offset + other).art).toBe(0);
    }
  }
});

test('two neighboring scenes crossfade without a blank frame in either direction', () => {
  for (let step = 0; step <= 100; step++) {
    const progress = step / 100;
    const outgoing = pose(-progress);
    const incoming = pose(1 - progress);
    expect(incoming.art + outgoing.art).toBeCloseTo(1);
    expect(incoming.copy + outgoing.copy).toBeCloseTo(1);
    expect(incoming.drift - outgoing.drift).toBeCloseTo(1);
  }
});

const view = { width: 1440, height: 900, time: 4 };
const print: Cloud = {
  kind: 'market',
  points: new Float32Array([0.5, 0.2, 1, 0]),
  box: { x: 640, y: 140, width: 760, height: 560 },
};

test('the flyby preserves the depth of the print instead of reducing every point to a wire', () => {
  const lower = { ...print, points: new Float32Array([0.5, 0.8, 1, 0]) };
  for (let stage = 1; stage <= 5; stage++) {
    const top = new Star(0);
    const bottom = new Star(0);
    work(stage, print, view, 0.35)(top, 0);
    work(stage, lower, view, 0.35)(bottom, 0);
    expect(bottom.y - top.y).toBeGreaterThan(view.height / 3);
  }
});

test('reversing across a handoff restores the same glowing particle at both stops', () => {
  const shot = { from: print, to: print, leg: 1 };
  const dot = new Star(1);
  const expected = new Star(1);
  for (const mix of [0, 1, 0]) {
    journey(view, { ...shot, mix: 0.5 })(dot, 4);
    expect(dot.light).toBeGreaterThan(0);
    journey(view, { ...shot, mix })(dot, 4);
    work(1 + mix, print, view, 0)(expected, 4);
    expect(dot).toEqual(expected);
  }
});
