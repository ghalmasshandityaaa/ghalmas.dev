import type { Star } from '@features/flight/render/star';
import { ball, turn } from './primitives';
import type { Model } from './solid';

const mast = 0.95;

// Two gateways and, between them, the backend that listens to both.
function masts(dot: Star, time: number, pick: number): number {
  const index = Math.floor(pick * 3) - 1;
  const part = (pick * 3) % 1;
  const head = index ? -0.62 : -0.36;
  let z = 0;
  if (part < 0.35) {
    dot.x = 0.02 * Math.cos(dot.phase);
    dot.y = head * dot.depth + 0.1;
    dot.light = 0.9;
  } else if (part < 0.65) {
    z = ball(dot, index ? 0.1 : 0.16);
    dot.y += head;
  } else {
    const age = (Math.floor(dot.depth * 3) + time * 0.9) % 3;
    const r = 0.14 + age * (index ? 0.11 : 0.06);
    dot.x = r * Math.cos(dot.phase);
    dot.y = head;
    dot.light = 1 - age / 3;
    z = r * Math.sin(dot.phase);
  }
  dot.accent = index ? 0 : 1;
  dot.x += index * mast;
  return z;
}

/** Notifications from two gateways crossing on their way to one listener. */
export const ripples: Model = (time) => (dot, pick) => {
  if (pick > 0.84) return masts(dot, time, (pick - 0.84) / 0.16);
  const rows = dot.phase < Math.PI;
  const x = (rows ? dot.spread : Math.round(dot.spread * 60) / 60) * 2.1;
  const z = (rows ? Math.round(dot.depth * 54) / 54 : dot.depth) * 3.4 - 1.9;
  const left = Math.hypot(x + mast, z);
  const right = Math.hypot(x - mast, z);
  const a = Math.sin(left * 11 - time * 2.6) / (1 + left * 1.6);
  const b = Math.sin(right * 11 - time * 2.6) / (1 + right * 1.6);
  const swell = a + b;
  dot.x = x;
  dot.y = 0.24 - swell * 0.13;
  // A pulse of green travels out with every second crest.
  const crest = Math.min(1, Math.max(0, swell));
  dot.accent = Math.sin(Math.min(left, right) * (11 / 2) - time * 1.3 + turn / 8) > 0.6 ? crest : 0;
  dot.light = 0.24 + 1.1 * crest ** 1.5;
  return z;
};
