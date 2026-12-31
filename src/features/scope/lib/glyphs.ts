import { nodeAt } from '@shared/svg/node-at';

type Point = [number, number, number];
const { PI, sin, cos } = Math;

// A common camera keeps the service, stream and storage symbols in the same space.
const surfaces = {
  sphere(u, v) {
    const radius = Math.sqrt(1 - v * v);
    return [radius * cos(u), v, radius * sin(u)];
  },
  store(u, v) {
    const disc = Math.round(v * 1.5);
    return [0.86 * cos(u), disc * 0.62 + 0.6 * v - 0.4 * disc, 0.86 * sin(u)];
  },
  orbit(u, v) {
    const radius = 0.72 + 0.32 * cos(v * PI);
    return [radius * sin(u), radius * cos(u), 0.32 * sin(v * PI)];
  },
  queue(u, v) {
    return [Math.round(v * 3) / 3, 0.62 * cos(u), 0.62 * sin(u)];
  },
  wave(u, v) {
    return [u / PI - 1, 0.48 * sin(u + v) + v * 0.32, v * 0.8];
  },
  cube(u, v) {
    const face = (u * 3) / (2 * PI);
    const x = (face % 1) * 2 - 1;
    if (face < 1) return [x, -1, v];
    return face < 2 ? [1, v, x] : [x, v, 1];
  },
} satisfies Record<string, (u: number, v: number) => Point>;

export type Glyph = keyof typeof surfaces;

// Pack each depth band into one path so the page only needs three strokes per shape.
export function glyphPaths(name: Glyph): string[] {
  const paths: [string, string, string] = ['', '', ''];
  const scale = name === 'cube' ? 35 : 49;
  const rows = name === 'queue' ? 6 : 16;
  const cols = name === 'cube' ? 39 : 36;
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i < cols; i++) {
      const [x, y, z] = surfaces[name]((i * 2 * PI) / cols, (2 * j) / rows - 1);
      const depth = x * 0.5 + z * 0.75;
      const px = Math.round(scale * (x * 0.83 - z * 0.55));
      const py = Math.round(scale * (y * 0.9 + depth * 0.48));
      const band = depth - y * 0.48;
      const dot = nodeAt(`${px} ${py}`);
      if (band < -0.16) paths[0] += dot;
      else if (band < 0.45) paths[1] += dot;
      else paths[2] += dot;
    }
  }
  return paths;
}

export const glyphs = Object.keys(surfaces) as Glyph[];
