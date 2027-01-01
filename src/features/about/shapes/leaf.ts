import { hash, type Part } from './solid';
import { sheet } from './strokes';

const [width, depth] = [1.02, 1.4];
const lines = 17;

// Pages rise out of the spine and settle towards the edge.
function swell(x: number): number {
  return 0.24 * Math.sin(Math.PI * Math.min(1, x) ** 0.62) * (1 - 0.45 * x);
}

/** One page with a heading, lines of words and an outline. */
export function leaf(side: -1 | 1, tag: number): Part[] {
  const text: Part = {
    weight: 1.25,
    place: (u, v, w) => {
      const line = Math.floor(u * lines);
      const inner = u * lines - line;
      const head = line === 0;
      const word = Math.floor(inner * 9);
      const long = head ? 0.5 : line % 6 === 5 ? 0.45 : 1;
      const gap = (word + (inner * 9 - word) * (0.62 + 0.3 * hash(word + line * 11))) / 9;
      const x = 0.15 + gap * 0.74 * long;
      const z = ((line + 1.2 + (w - 0.5) * (head ? 0.62 : 0.36)) / (lines + 1.4) - 0.5) * depth;
      const marked = hash(line * 7 + word + side * 3) > 0.93;
      return [side * x, swell(x), z, 0.75, marked ? 1 : 0, tag, v];
    },
  };
  const paper: Part = {
    weight: 0.75,
    place: (u, v) => {
      const light = 0.14 + 0.4 * (1 - u) ** 6 + 0.12 * u;
      return [side * u * width, swell(u), (v - 0.5) * depth, light, 0, tag];
    },
  };
  const edge: Part = {
    weight: 0.42,
    place: (u, v) => {
      const free = v < 0.4;
      const x = free ? 1 : u;
      const z = free ? u - 0.5 : v < 0.7 ? 0.5 : -0.5;
      return [side * x * width, swell(x), z * depth, 1, 0, tag];
    },
  };
  return [text, paper, edge];
}

/** The pages underneath and the cover. */
export function shelf(): Part[] {
  const stack = [-1, 1].map((side): Part => ({
    weight: 0.75,
    place: (u, v, w) => {
      const sheetNo = Math.floor(w * 9);
      const front = v < 0.6;
      const x = front ? u : 1 + sheetNo * 0.003;
      const z = front ? 0.5 : u - 0.5;
      const drop = 0.012 + sheetNo * 0.016;
      return [side * x * width, swell(x) - drop * (1 + 0.4 * x), z * depth, 0.5, 0, 0];
    },
  }));
  const cover = [-1, 1].flatMap((side): Part[] => [
    sheet([0, -0.2, 0.75], [side * 1.1, 0.01, 0], [0, 0, 0.03], { light: 0.9, gain: 7 }),
    sheet([side * 1.1, -0.19, -0.76], [0, 0, 1.54], [0.02, 0, 0], { light: 0.9, gain: 7 }),
  ]);
  return [...stack, ...cover];
}

const students = 32;

/** One light per student, and the dust they rise through. */
export function letters(student: number, dust: number): Part[] {
  return [
    {
      weight: 0.5,
      place: (u, v, w) => {
        const who = Math.floor(u * students);
        const r = 0.021 * v * v;
        const [x, y] = [r * Math.cos(w * 6.2832), r * Math.sin(w * 6.2832)];
        return [hash(who + 5), y, x, 1, 1, student, who / students];
      },
    },
    { weight: 0.5, place: (u, v, w) => [v, 0, (w - 0.5) * 0.2, 0.55, 0, dust, u] },
  ];
}
