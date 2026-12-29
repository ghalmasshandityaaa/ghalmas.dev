import { describe, expect, test } from 'bun:test';
import { scopeLayers } from '@features/scope/data/scope-layers';
import { getMorph } from '@features/scope/lib/get-morph';
import { scopeFrame } from '@features/scope/lib/scope-frame';

const pose = { morph: 0, height: 480, bottom: 700, drift: 0.5, pulse: 0.5 };
const heights = [300, 480, 1500];
const morphs = [0, 0.4, 1, 1.5, 2];
const poses = heights.flatMap((height) =>
  morphs.flatMap((morph) => [0, 0.37, 1].map((drift) => ({ ...pose, morph, height, drift }))),
);

describe('scope thread', () => {
  test('enters at 6% and leaves the drawing at 50%, straight down', () => {
    for (const at of poses) {
      const { thread } = scopeFrame(at);
      expect(thread).toStartWith('M60 0C60 ');
      expect(thread).toMatch(new RegExp(` 500 [\\d.]+ 500 ${at.height}$`));
    }
  });

  test('the dot travels from the top of the block to its bottom', () => {
    for (const morph of morphs) {
      const bead = (pulse: number): string => scopeFrame({ ...pose, morph, pulse }).bead;
      expect(bead(-0.1)).toBe('');
      expect(bead(0)).toBe('M60 0h0');
      expect(bead(0.9)).toBe('M500 480h0');
      expect(bead(1)).toBe('M500 700h0');
      expect(bead(1.1)).toBe('');
    }
  });
});

describe('scope figures', () => {
  test('share one path structure and never produce invalid coordinates', () => {
    const shape = (path: string): string => path.replace(/-?\d+(\.\d+)?/g, '0');
    const { ink, thread, dots } = scopeFrame(pose);
    for (const at of poses) {
      const frame = scopeFrame(at);
      expect(shape(frame.ink)).toBe(shape(ink));
      expect(shape(frame.thread)).toBe(shape(thread));
      expect(shape(frame.dots)).toBe(shape(dots));
    }
  });

  test('a morph starts and ends exactly on its figures', () => {
    for (const index of [0, 1]) {
      const near = scopeFrame({ ...pose, morph: index + 1 - 1e-9 });
      expect(near.ink).toBe(scopeFrame({ ...pose, morph: index + 1 }).ink);
    }
  });

  test('scrolling rests on every discipline, in order', () => {
    const rests = Array.from({ length: 101 }, (_, i) => getMorph(i / 100));
    expect(rests).toEqual(rests.toSorted((a, b) => a - b));
    for (const discipline of scopeLayers.keys()) {
      expect(rests.filter((morph) => morph === discipline).length).toBeGreaterThan(15);
    }
  });
});
