import type { Part, Vec } from './solid';

interface Ink {
  light?: number;
  accent?: number;
  tag?: number;
  extra?: number;
  /** Width of a stroke. */
  thick?: number;
  /** Grains per unit of length or area. */
  gain?: number;
}

/** A filled parallelogram from one corner along two sides. */
export function sheet(corner: Vec, a: Vec, b: Vec, ink: Ink = {}): Part {
  const { light = 0.6, accent = 0, tag = 0, extra = 0, gain = 1 } = ink;
  return {
    weight: Math.hypot(...a) * Math.hypot(...b) * gain,
    place: (u, v) => [
      corner[0] + a[0] * u + b[0] * v,
      corner[1] + a[1] * u + b[1] * v,
      corner[2] + a[2] * u + b[2] * v,
      light,
      accent,
      tag,
      extra,
    ],
  };
}

/** A round stroke through two or more points. */
export function stroke(path: readonly Vec[], ink: Ink = {}): Part[] {
  const { light = 0.8, accent = 0, tag = 0, extra = 0, thick = 0.008, gain = 1 } = ink;
  return path.slice(1).map((to, i) => {
    const from = path[i] ?? to;
    return {
      weight: Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) * gain,
      place: (u, v, w) => {
        const r = thick * Math.sqrt(w);
        const x = from[0] + (to[0] - from[0]) * u + r * Math.cos(v * 6.2832);
        const y = from[1] + (to[1] - from[1]) * u + r * Math.sin(v * 6.2832);
        return [x, y, from[2] + (to[2] - from[2]) * u, light, accent, tag, extra];
      },
    };
  });
}

/** The corners of a flat rectangle, closed. */
export function frame(x: number, y: number, width: number, height: number): Vec[] {
  return [
    [x, y, 0],
    [x + width, y, 0],
    [x + width, y + height, 0],
    [x, y + height, 0],
    [x, y, 0],
  ];
}
