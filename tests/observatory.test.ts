import { expect, test } from 'bun:test';
import { observatory } from '@features/flight/render/observatory';
import { bands, letter } from '@features/flight/render/observatory/latin';
import { dial, floor } from '@features/flight/render/observatory/scene';
import { Star } from '@features/flight/render/star';
import { at } from '@shared/lib/at';

const stars = Array.from({ length: 6000 }, (_, i) => new Star(i));
const project = observatory(stars.length);
const trees = stars.length * floor;
const circle = stars.length * dial;

test('every letter of the inscription has a carved form inside its cell', () => {
  for (const name of new Set(bands.join(''))) {
    const cuts = letter(name);
    expect(cuts.length).toBeGreaterThan(0);
    for (const { x, y, dx, dy } of cuts) {
      for (const end of [x, y, x + dx, y + dy]) expect(Math.abs(end)).toBeLessThanOrEqual(0.5);
    }
  }
});

for (const [width, height] of [
  [1440, 900],
  [390, 844],
] as const) {
  function expose(p: number, time = 2) {
    const place = project({ width, height, time }, p);
    return stars.map((dot, i) => {
      place(dot, i * 4);
      return { x: dot.x / width, y: dot.y / height, light: dot.light, accent: dot.accent };
    });
  }

  test(`neighbouring bands of letters turn against each other at ${width}px`, () => {
    const after = expose(7, 2.1);
    const moves = expose(7).flatMap((dot, i) => {
      const front = i >= circle && dot.accent > 0.85 && Math.abs(dot.x - 0.5) < 0.08;
      return front ? [{ y: dot.y, dx: at(after, i).x - dot.x }] : [];
    });
    const bottom = Math.max(...moves.map(({ y }) => y));
    const outer = moves.filter(({ y }) => y > bottom - 0.03);
    expect(outer.length).toBeGreaterThan(3);
    const direction = Math.sign(at(outer, 0).dx);
    expect(outer.every(({ dx }) => dx * direction > 0)).toBe(true);
    expect(moves.some(({ y, dx }) => y > 0.6 && dx * direction < 0)).toBe(true);
  });

  test(`the circle fits the screen and lights from its centre before any tree at ${width}px`, () => {
    const lit = (p: number) => expose(p).filter(({ light }, i) => i >= circle && light > 0.1);
    const reach = (p: number) => Math.max(...lit(p).map(({ x }) => Math.abs(x - 0.5)));
    expect(lit(6.4)).toHaveLength(0);
    expect(reach(6.46)).toBeLessThan(reach(6.5));
    expect(reach(6.5)).toBeLessThan(reach(7));
    expect(reach(7)).toBeLessThan(0.5);
    const grown = (p: number) => expose(p).filter(({ light }, i) => i < trees && light > 0.1);
    expect(grown(6.59)).toHaveLength(0);
    for (const side of [-1, 1]) {
      const crown = grown(7).filter(({ x, y }) => (x - 0.5) * side > 0.2 && y > 0 && y < 0.3);
      expect(crown.length).toBeGreaterThan(50);
    }
  });

  test(`the scene withdraws and retraces cleanly at ${width}px`, () => {
    const before = expose(6.71, 13);
    const exit = expose(7.65, 13);
    expect(exit.every(({ x, y, light }) => Number.isFinite(x + y) && light >= 0)).toBe(true);
    expect(exit.every(({ light }, i) => (i >= trees && i < circle) || light === 0)).toBe(true);
    expect(expose(6.71, 13)).toEqual(before);
  });
}
