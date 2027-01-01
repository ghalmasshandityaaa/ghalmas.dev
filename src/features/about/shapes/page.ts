import type { Grain, Part } from './solid';
import { frame, sheet, stroke } from './strokes';

const turn = 0.36;

// Turn the window a little towards the database.
function face(part: Part, left: number, top: number): Part {
  return {
    weight: part.weight,
    place: (u, v, w): Grain => {
      const [x, y, z, ...ink] = part.place(u, v, w);
      return [
        left + x * Math.cos(turn) + z,
        top + y,
        z - x * Math.sin(turn),
        ...ink,
      ] as unknown as Grain;
    },
  };
}

function bar(x: number, y: number, size: readonly [number, number], light: number): Part {
  return sheet([x, y, 0], [size[0], 0, 0], [0, size[1], 0], { light, gain: 4 });
}

// Hills and a sun stand in for the picture at the top of the page.
const picture: Part = {
  weight: 0.5,
  place: (u, v, w) => {
    const x = -0.72 + 0.62 * u;
    const hill = 0.1 + 0.07 * Math.sin(u * 7) + 0.05 * Math.sin(u * 15 + 1);
    const ridge = w < 0.35;
    const y = -0.05 + (ridge ? hill - v * v * 0.012 : hill * v);
    return [x, y, 0, ridge ? 1 : 0.2 + 0.45 * v, 0];
  },
};
const sun: Part = {
  weight: 0.06,
  place: (u, v) => {
    const r = 0.055 * Math.sqrt(v);
    return [-0.24 + r * Math.cos(u * 6.2832), 0.27 + r * Math.sin(u * 6.2832), 0, 1, 1];
  },
};

// The cards light up when their data arrives.
function card(index: number): Part[] {
  const x = -0.72 + index * 0.5;
  const ink = { tag: 6 + index, extra: 1 };
  return [
    ...stroke(frame(x, -0.5, 0.44, 0.37), { ...ink, light: 0.75, gain: 0.3 }),
    sheet([x + 0.03, -0.31, 0], [0.38, 0, 0], [0, 0.15, 0], { ...ink, light: 0.42, gain: 3.4 }),
    sheet([x + 0.03, -0.39, 0], [0.3, 0, 0], [0, 0.03, 0], { ...ink, light: 0.7, gain: 4 }),
    sheet([x + 0.03, -0.45, 0], [0.2, 0, 0], [0, 0.03, 0], { ...ink, light: 0.6, gain: 4 }),
  ];
}

/** A web page in its browser window. */
export function page(x: number, y: number): Part[] {
  const outline = frame(-0.8, -0.56, 1.6, 1.12);
  const buttons = [0, 1, 2].map((i) =>
    sheet([-0.75 + i * 0.065, 0.475, 0], [0.035, 0, 0], [0, 0.035, 0], { light: 1, gain: 12 }),
  );
  return [
    ...stroke(outline, { light: 0.9, thick: 0.009, gain: 0.4 }),
    ...stroke(
      [
        [-0.8, 0.43, 0],
        [0.8, 0.43, 0],
      ],
      { light: 0.8, gain: 0.3 },
    ),
    ...buttons,
    ...stroke(frame(-0.5, 0.465, 1.1, 0.055), { light: 0.45, gain: 0.2 }),
    bar(-0.46, 0.483, [0.42, 0.02], 0.5),
    ...stroke(frame(-0.72, -0.05, 0.62, 0.41), { light: 0.6, gain: 0.25 }),
    picture,
    sun,
    bar(0, 0.27, [0.62, 0.065], 1),
    bar(0, 0.17, [0.46, 0.065], 1),
    bar(0, 0.09, [0.66, 0.022], 0.4),
    bar(0, 0.045, [0.58, 0.022], 0.4),
    sheet([0, -0.05, 0], [0.25, 0, 0], [0, 0.065, 0], { light: 0.9, accent: 1, gain: 6 }),
    ...[0, 1, 2].flatMap(card),
  ].map((part) => face(part, x, y));
}
