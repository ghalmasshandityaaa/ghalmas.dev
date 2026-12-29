import { describe, expect, test } from 'bun:test';
import { scopeLayers } from '@features/scope/data/scope-layers';
import type { Figure } from '@features/scope/interfaces/figure.interface';
import { closeBraces } from '@features/scope/lib/morph/close-braces';
import { tieCloud } from '@features/scope/lib/morph/tie-cloud';
import { scopeFrame } from '@features/scope/lib/scope-frame';
import { pointOnStrand } from '@features/scope/lib/strand/point-on-strand';
import type { Point } from '@features/scope/types/point.type';
import { at } from '@shared/lib/at';

/** Which side of the line from `a` to `b` the point is on. */
function sideOf(a: Point, b: Point, point: Point): number {
  const cross = (b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]);
  return Math.abs(cross) < 1e-6 ? 0 : Math.sign(cross);
}

/** How often the nested contours of one half cross each other, over both halves. */
function countCrossings({ contours }: Figure): number {
  const lines = contours.map((contour) =>
    Array.from({ length: 41 }, (_, i) => pointOnStrand(contour, i / 10)),
  );
  const half = lines.length / 2;
  let count = 0;
  for (const [i, line] of lines.entries()) {
    const others = lines.slice(i + 1, i < half ? half : undefined);
    for (const other of others) {
      for (let a = 0; a < 40; a++) {
        const [start, end] = [at(line, a), at(line, a + 1)];
        const sides = other.map((point) => sideOf(start, end, point));
        for (let b = 0; b < 40; b++) {
          if (at(sides, b) * at(sides, b + 1) >= 0) continue;
          const [from, to] = [at(other, b), at(other, b + 1)];
          if (sideOf(from, to, start) * sideOf(from, to, end) < 0) count++;
        }
      }
    }
  }
  return count;
}

describe('scope morphs', () => {
  test('nested lines never tangle: no more crossings on the way than at either end', () => {
    for (const height of [300, 480, 1500]) {
      for (const [index, morph] of [closeBraces, tieCloud].entries()) {
        const ends = [index, index + 1].map((i) => at(scopeLayers, i).draw(height, 0.5));
        const limit = Math.max(...ends.map(countCrossings));
        for (let t = 0.05; t < 1; t += 0.05) {
          expect(countCrossings(morph(height, 0.5, t))).toBeLessThanOrEqual(limit);
        }
      }
    }
  });

  test('dots travel through a morph without jumping, also where the ring becomes a loop', () => {
    const points = (path: string): number[] => (path.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
    for (const pulse of [0.2, 0.35, 0.5, 0.65, 0.8]) {
      let last: number[] | undefined;
      for (let morph = 0; morph <= 2; morph += 1 / 256) {
        const { dots, bead } = scopeFrame({ height: 480, bottom: 700, drift: 0.5, morph, pulse });
        const now = points(dots + bead);
        const steps = now.map((value, i) => Math.abs(value - at(last ?? now, i)));
        expect(Math.max(...steps)).toBeLessThan(25);
        last = now;
      }
    }
  });
});
