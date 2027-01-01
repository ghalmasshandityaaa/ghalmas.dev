import type { Path } from '@features/flight/render/project';
import type { Star } from '@features/flight/render/star';

/** The grain being drawn. One object is reused for all of them. */
export interface Moving {
  x: number;
  y: number;
  z: number;
  light: number;
  accent: number;
  tag: number;
  extra: number;
}

/** Reads every grain, lets `move` animate it and puts it on screen. */
export function play(
  points: Float32Array,
  put: (dot: Star, x: number, y: number, z: number) => void,
  move: (grain: Moving, dot: Star) => void,
): Path {
  const grain: Moving = { x: 0, y: 0, z: 0, light: 0, accent: 0, tag: 0, extra: 0 };
  return (dot, i) => {
    const offset = i * 2;
    grain.x = points[offset] ?? 0;
    grain.y = points[offset + 1] ?? 0;
    grain.z = points[offset + 2] ?? 0;
    grain.light = points[offset + 3] ?? 0;
    grain.accent = points[offset + 4] ?? 0;
    grain.tag = points[offset + 5] ?? 0;
    grain.extra = points[offset + 6] ?? 0;
    move(grain, dot);
    dot.light = grain.light;
    dot.accent = grain.accent;
    put(dot, grain.x, grain.y, grain.z);
  };
}
