import { random } from '@features/flight/random';
import type { Path } from '@features/flight/render/project';
import type { View } from '@features/flight/render/star';
import type { Box } from '@features/flight/types';
import { at } from '@shared/lib/at';

/** Draws a shape inside `box`, in the same pixels as the view. */
export type Shape = (box: Box, view: View) => Path;
/** x right, y up, z towards the reader, brightness, green 0..1, which kind, one free value. */
export type Grain = readonly [
  x: number,
  y: number,
  z: number,
  light: number,
  accent?: number,
  tag?: number,
  extra?: number,
];
export type Vec = readonly [x: number, y: number, z: number];

export interface Part {
  /** Share of the grains, relative to the other parts. */
  weight: number;
  /** `u` runs evenly over 0..1 along the part; `v` and `w` are random. */
  place: (u: number, v: number, w: number) => Grain;
}

const count = 46000;
/** Values per grain. An engine offset of `i` reads from `i * 2`. */
const stride = 8;

// Index of the first running total above `target`.
export function find(totals: Float64Array, target: number): number {
  let low = 0;
  let high = totals.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((totals[middle] ?? 0) > target) high = middle;
    else low = middle + 1;
  }
  return low;
}

// An even sequence gives every part its share, also when a phone stops at 20,000 grains.
export function solid(parts: Part[], visible?: (grain: Grain) => boolean): Float32Array {
  const points = new Float32Array(count * stride);
  let total = 0;
  const totals = Float64Array.from(parts, ({ weight }) => (total += weight));
  const next = random(137);
  const draw = (index: number): Grain => {
    const target = ((index * 0.6180339887) % 1) * total;
    const found = find(totals, target);
    const { weight, place } = at(parts, found);
    return place(1 - ((totals[found] ?? 0) - target) / weight, next(), next());
  };
  for (let i = 0; i < count; i++) {
    let grain = draw(i + 1);
    for (let retry = 1; visible && retry < 9 && !visible(grain); retry++) {
      grain = draw(i + 1 + retry * count);
    }
    points.set(grain as readonly number[], i * stride);
  }
  return points;
}

/** Repeatable noise, 0..1. */
export function hash(seed: number): number {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
}
