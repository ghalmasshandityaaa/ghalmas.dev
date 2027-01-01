import { expect, test } from 'bun:test';
import { planet } from '@features/flight/render/planet';
import { Star } from '@features/flight/render/star';

const wide = [0.565, 0.48, 0.42, 0.42, 0.48, 0.565];
const stacked = [0.355, 0.355, 0.355, 0.594, 0.594, 0.594];

// Both a narrow landscape phone and a tall tablet use two rows of controls.
for (const [width, height, rows, columns] of [
  [1440, 900, wide, 6],
  [720, 450, stacked, 3],
  [800, 1024, stacked, 3],
] as const) {
  test(`stone faces surround their labels at ${width} × ${height}`, () => {
    const count = 6000;
    const place = planet(count)({ width, height, time: 2 }, 6);
    for (const [id, y] of rows.entries()) {
      const x = ((id % columns) + 0.5) / columns;
      const quadrants = new Set<number>();
      for (let i = id; i < count * 0.46; i += 6) {
        const dot = new Star(i);
        place(dot, i * 4);
        const dx = dot.x / width - x;
        const dy = dot.y / height - y;
        if (dot.light > 0.35 && Math.abs(dx) > 0.12 / columns && Math.abs(dy) > 0.04) {
          quadrants.add(Math.sign(dx) + 2 * Math.sign(dy));
        }
      }
      expect(quadrants.size).toBe(4);
    }
  });

  test(`the stones sink out of sight before trees reuse their grains at ${width} × ${height}`, () => {
    const count = 6000;
    const view = { width, height, time: 2 };
    const globe = planet(count);
    const visible = (p: number) => {
      const place = globe(view, p);
      return Array.from({ length: count * 0.46 }, (_, i) => {
        const dot = new Star(i);
        place(dot, i * 4);
        return dot.light;
      }).filter((light) => light > 0.02).length;
    };
    expect(visible(6.3)).toBeGreaterThan(count * 0.2);
    expect(visible(6.5)).toBe(0);
  });
}
