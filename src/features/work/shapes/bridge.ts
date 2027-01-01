import { lerp } from '@features/flight/render/project';
import type { Star } from '@features/flight/render/star';
import { wave } from './primitives';
import type { Model } from './solid';

const pier = 0.95;
const half = 0.24;

// The main cable hangs between the piers and runs down to the deck on either side.
function cable(x: number): number {
  const u = Math.abs(x);
  if (u < pier) return 0.2 - 0.92 * (u / pier) ** 2;
  const t = (u - pier) / (1.95 - pier);
  return -0.72 + 1.02 * t - 0.12 * Math.sin(t * Math.PI);
}

function water(dot: Star, time: number): number {
  const z = Math.round(dot.depth * 22) / 22;
  const roll =
    Math.sin(dot.spread * 15 + time + z * 8) * Math.sin(dot.spread * 6 - time * 0.6 + z * 17);
  dot.x = dot.spread * 2.1;
  dot.y = 0.82 + 0.03 * roll;
  dot.light = 0.38 + 0.6 * Math.max(0, roll);
  return z * 2.4 - 1.3;
}

function tower(dot: Star, pick: number, z: number): number {
  const shaft = Math.sign(dot.spread) * pier;
  const round = dot.phase * 2;
  dot.light = 0.8;
  dot.x = shaft + 0.05 * Math.cos(round);
  if (pick < 0.25) {
    dot.y = Math.floor(dot.depth * 4) * 0.25 - 0.72;
    return half * Math.sin(dot.phase * 5);
  }
  dot.y = dot.depth * 1.56 - 0.76;
  return z + 0.05 * Math.sin(round);
}

function cables(dot: Star, pick: number): void {
  if (pick < 0.6) {
    dot.x = dot.spread * 1.95;
    dot.y = cable(dot.x) + 0.018 * Math.cos(dot.phase * 7);
    dot.light = 0.9;
    return;
  }
  dot.x = (Math.round(dot.spread * 36) / 36) * 1.95;
  dot.y = lerp(cable(dot.x), 0.3, dot.depth);
  dot.light = 0.65;
}

function deck(dot: Star, side: number): number {
  dot.x = dot.spread * 2.05;
  dot.y = 0.3 + 0.05 * (dot.depth - 0.5);
  dot.light = 0.7;
  return side * half;
}

// Two lanes of traffic, one each way.
function lanes(dot: Star, time: number, side: number): number {
  const beat = wave(dot.spread * 2 - side * time * 0.35, 0.22);
  dot.x = dot.spread * 2.05;
  dot.y = 0.3;
  dot.accent = beat > 0 ? 1 : 0;
  dot.light = 0.25 + beat;
  return side * 0.11 + (dot.depth - 0.5) * 0.06;
}

/** A bridge from the client to the services on the far side. */
export const bridge: Model = (time) => (dot, pick) => {
  const side = dot.phase < Math.PI ? -1 : 1;
  if (pick < 0.2) return tower(dot, pick * 5, side * half);
  if (pick < 0.56) {
    cables(dot, (pick - 0.2) / 0.36);
    return side * half;
  }
  if (pick < 0.66) return lanes(dot, time, side);
  return pick < 0.8 ? deck(dot, side) : water(dot, time);
};
