import { describe, expect, test } from 'bun:test';
import type { Path } from '@features/flight/render/project';
import { Star, type View } from '@features/flight/render/star';
import { branches } from '@features/inquiry/shapes/branches';
import { flock } from '@features/inquiry/shapes/flock';
import { globe } from '@features/inquiry/shapes/globe';
import { letter } from '@features/inquiry/shapes/letter';
import { network } from '@features/inquiry/shapes/network';

const count = 8000;
const rest = { flight: 40, energy: 0, focus: 0, signal: 2, away: 0, built: 1 };
const screens = [
  { width: 1440, height: 900, spot: { left: -18, right: 740, top: 400, bottom: 840 } },
  { width: 390, height: 844, spot: { left: -20, right: 400, top: 250, bottom: 490 } },
];
const fly = flock(count);
const shapes = { letter: letter(count), globe: globe(count), network: network(count) };
const all = { ...shapes, branches: branches(count) };

function trace(path: Path): { x: number; y: number; light: number }[] {
  return Array.from({ length: count }, (_, i) => {
    const dot = new Star(i);
    path(dot, i * 4);
    return { x: dot.x, y: dot.y, light: dot.light };
  });
}

// Share of a 12 by 8 grid that holds at least one visible grain.
function spread(path: Path, { width, height }: View): number {
  const cells = new Set<number>();
  for (const { x, y, light } of trace(path)) {
    expect(Number.isFinite(x + y + light) && light >= 0).toBe(true);
    if (light < 0.05 || x < 0 || y < 0 || x >= width || y >= height) continue;
    cells.add(Math.floor((x / width) * 12) + 12 * Math.floor((y / height) * 8));
  }
  return cells.size / 96;
}

describe('contact shapes', () => {
  test('every shape is finite and fills most of a desktop or phone screen', () => {
    for (const { spot, ...size } of screens) {
      for (const time of [0, 23, 400]) {
        const view = { ...size, time };
        expect(spread(fly(view, spot, rest), view)).toBeGreaterThan(0.5);
        for (const shape of Object.values(all)) {
          expect(spread(shape(view, 0), view)).toBeGreaterThan(0.4);
        }
      }
    }
  });
});
