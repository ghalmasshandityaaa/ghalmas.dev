import { lerp } from '@features/flight/render/project';
import type { Star } from '@features/flight/render/star';
import { smoothStep } from '@shared/math/smooth-step';
import { crate, put, turn, wave } from './primitives';
import type { Model } from './solid';

// Three drums to each store: glass walls between lit rims, and a lid on each.
function store(dot: Star, side: number, pick: number): number {
  const part = pick % 1;
  const lid = part > 0.75;
  const around = dot.phase * 2;
  const r = lid ? 0.42 * Math.sqrt(dot.depth) : 0.42;
  const middle = side * 0.52 + (Math.floor(pick) - 1) * 0.25;
  dot.x = 1.45 + r * Math.cos(around);
  if (part < 0.35) {
    dot.y = middle + dot.spread * 0.1;
    dot.light = 0.35 + 0.4 * Math.cos(around) ** 4;
  } else {
    dot.y = middle + (part > 0.55 && !lid ? 0.1 : -0.1);
    dot.light = lid ? 0.5 : 0.9;
  }
  return r * Math.sin(around);
}

/** One stream of requests splitting into commands below and queries above, each with its store. */
export const fork: Model = (time) => (dot, pick) => {
  const side = dot.phase < Math.PI ? -1 : 1;
  const around = dot.phase * 2;
  dot.accent = side > 0 ? 1 : 0;
  if (pick < 0.1) {
    const z = crate(dot, pick * 10);
    dot.accent = 0;
    put(dot, -1.65, 0, 0.6);
    return z * 0.6;
  }
  if (pick < 0.5) return store(dot, side, ((pick - 0.1) / 0.4) * 3);
  const u = (dot.depth + time * 0.05) % 1;
  const split = smoothStep((u - 0.24) / 0.5);
  const r = lerp(0.2, 0.12, split) * Math.sqrt(0.3 + 0.7 * Math.abs(dot.spread));
  const angle = around + u * 7;
  const beat = wave(u * 4 - time * (side > 0 ? 0.35 : 0.6), 0.2);
  dot.x = lerp(-1.35, 1.05, u);
  dot.y = side * 0.52 * split + r * Math.sin(angle);
  dot.accent *= split > 0.02 ? 1 : 0;
  dot.light = 0.55 + 0.75 * beat;
  return r * Math.cos(angle) + Math.sin(u * turn) * 0.18 * side;
};
