import { expect, test } from 'bun:test';
import { Star } from '@features/flight/render/star';
import { scenes } from '@features/work/data/scenes';
import { studies } from '@features/work/data/studies';
import { forms, type Shape } from '@features/work/shapes/forms';
import { at } from '@shared/lib/at';

const stars = Array.from({ length: 4000 }, (_, i) => new Star(i));
const names = Object.keys(forms) as Shape[];

test('no two consecutive sections of a case study share a shape, including the next project', () => {
  studies.forEach((study, index) => {
    const { problem, decision, outcome, tools } = scenes[study.slug];
    const next = studies[index + 1] ?? studies[0];
    const page = [study.slug, problem, decision, outcome, tools, next.slug];
    expect(new Set(page).size).toBe(page.length);
  });
});

for (const [width, height] of [
  [864, 800],
  [390, 420],
] as const) {
  test(`every shape fills its box with visible grains at all times at ${width}px`, () => {
    const box = { left: 100, top: 40, width, height };
    for (const name of names) {
      // Scan whole loops: sums that wrap at 1 may not step past the last part.
      for (let time = 0; time < 40; time += 1.37) {
        const place = forms[name](box, { width: width + 200, height: height + 80, time });
        const seen = stars.filter((dot, i) => {
          place(dot, i * 4);
          // Grains outside 0 to 1 green would fall off the ink table and turn black.
          if (!(dot.accent >= 0 && dot.accent <= 1)) throw new Error(`${name} at ${time}s`);
          const across = Math.abs(dot.x - box.left - width / 2);
          const down = Math.abs(dot.y - box.top - height / 2);
          return dot.light > 0.1 && across < width / 2 && down < height / 2;
        });
        expect(seen.length).toBeGreaterThan(stars.length * 0.4);
        const xs = seen.map(({ x }) => x).sort((a, b) => a - b);
        const spread = at(xs, Math.floor(xs.length * 0.95)) - at(xs, Math.floor(xs.length * 0.05));
        expect(spread).toBeGreaterThan(width * 0.25);
      }
    }
  });
}
