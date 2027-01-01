import { describe, expect, test } from 'bun:test';
import { links, skills } from '@features/about/data/skills';
import { book } from '@features/about/shapes/book';
import { city } from '@features/about/shapes/city';
import { constellation } from '@features/about/shapes/constellation';
import { cover } from '@features/about/shapes/cover';
import { installments } from '@features/about/shapes/installments';
import { monument } from '@features/about/shapes/monument';
import { prices } from '@features/about/shapes/prices';
import { products } from '@features/about/shapes/products';
import { records } from '@features/about/shapes/records';
import { Star } from '@features/flight/render/star';

const print = { width: 2, height: 2, data: new Uint8ClampedArray(16).fill(255) } as ImageData;
const shapes = {
  cover: () => cover(print),
  records,
  products,
  city,
  installments,
  prices,
  constellation,
  book,
  monument,
};
const screens = [
  { width: 1440, height: 900, count: 46000 },
  { width: 390, height: 844, count: 20000 },
];

describe('about shapes', () => {
  test.each(Object.entries(shapes))('%s stays whole on every screen', (_, make) => {
    const shape = make();
    for (const { width, height, count } of screens) {
      const stars = Array.from({ length: count }, (_, i) => new Star(i));
      const box = { x: 0, y: height * 0.1, width, height: height * 0.7 };
      for (const time of [0, 3.3, 5000]) {
        const draw = shape(box, { width, height, time });
        let shown = 0;
        stars.forEach((dot, i) => {
          draw(dot, i * 4);
          if (!Number.isFinite(dot.x + dot.y + dot.light + dot.accent))
            throw new Error(`Grain ${i}`);
          const inside = dot.x > 0 && dot.x < width && dot.y > 0 && dot.y < height;
          if (inside && dot.light > 0.05) shown++;
        });
        expect(shown / count).toBeGreaterThan(0.5);
      }
    }
  });

  test('records turn green only after the check', () => {
    const draw = records()(
      { x: 0, y: 0, width: 1000, height: 700 },
      { width: 1000, height: 700, time: 3 },
    );
    const green = { above: 0, below: 0 };
    for (let i = 0; i < 46000; i++) {
      const dot = new Star(i);
      draw(dot, i * 4);
      // The check line leans, so look at the right half, where it stays near the middle.
      if (dot.accent < 0.5 || dot.light < 0.1 || dot.x < 500) continue;
      if (dot.y < 280) green.above++;
      if (dot.y > 460) green.below++;
    }
    expect(green.above).toBeGreaterThan(300);
    expect(green.below).toBe(0);
  });
});

test('the skill map counts jobs and joins known skills', () => {
  const jobs = Object.fromEntries(skills.map((skill) => [skill.name, skill.jobs]));
  expect(jobs).toMatchObject({ Redis: 5, NestJS: 3, MySQL: 3, Go: 2, Rust: 1 });
  expect(links.flat().every((index) => index in skills)).toBe(true);
});
