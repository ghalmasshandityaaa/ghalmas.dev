import { expect, test } from 'bun:test';
import { galaxy } from '@features/flight/render/galaxy';
import { Star } from '@features/flight/render/star';

const stars = Array.from({ length: 6000 }, (_, i) => new Star(i));
const project = galaxy(stars.length);

test('the luminous nucleus stays registered with the lens and the rising sun', () => {
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ] as const) {
    for (const [p, y] of [
      [0.42, 0.48],
      [5.7, 0.58],
    ] as const) {
      const place = project({ width, height, time: 13 }, p);
      const aperture = Math.min(width, height) * 0.025;
      let lights = 0;
      stars.forEach((dot, i) => {
        place(dot, i * 4);
        const distance = Math.hypot(dot.x - width * 0.5, dot.y - height * y);
        if (distance < aperture && dot.light > 0.8 && dot.accent > 0.9) lights++;
      });
      expect(lights).toBeGreaterThan(25);
    }
  }
});

test('grains out of sight go dark and return to their original places on reverse', () => {
  const view = { width: 1440, height: 900, time: 2 };
  const fly = (p: number) => {
    const place = project(view, p);
    stars.forEach((dot, i) => {
      place(dot, i * 4);
    });
  };
  fly(0.52);
  const before = stars.map(({ x, y, light }) => [x, y, light]);
  fly(2.9);
  expect(stars.some(({ light }) => light === 0)).toBe(true);
  expect(stars.every(({ x, y, light }) => Number.isFinite(x + y) && light >= 0)).toBe(true);
  fly(0.52);
  expect(stars.map(({ x, y, light }) => [x, y, light])).toEqual(before);
});

test('visible grains never jump while the camera flies past folds or recycles dust', () => {
  const view = { width: 1440, height: 900, time: 2 };
  for (const start of [0.55, 1.5, 2.9, 4.4, 5.2]) {
    const seen = stars.map(() => ({ x: 0, y: 0, light: 0 }));
    let leap = 0;
    for (let p = start; p < start + 0.1; p += 0.0005) {
      const place = project(view, p);
      stars.forEach((dot, i) => {
        place(dot, i * 4);
        const last = seen[i];
        if (!last) return;
        const bright = Math.min(dot.light, last.light) > 0.15;
        const inside = Math.abs(dot.x - 720) < 720 && Math.abs(dot.y - 450) < 450;
        if (bright && inside) leap = Math.max(leap, Math.hypot(dot.x - last.x, dot.y - last.y));
        last.x = dot.x;
        last.y = dot.y;
        last.light = dot.light;
      });
    }
    expect(leap).toBeGreaterThan(0);
    expect(leap).toBeLessThan(24);
  }
});
