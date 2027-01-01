import { lerp } from '@features/flight/render/project';
import type { Star } from '@features/flight/render/star';
import { disc, turn } from './primitives';
import type { Model } from './solid';

const arms = [
  { from: [-0.62, 0.06], to: [-0.18, 0.5] },
  { from: [-0.18, 0.5], to: [0.68, -0.48] },
] as const;

function bar(dot: Star, time: number, pick: number): number {
  const arm = arms[pick < 0.34 ? 0 : 1];
  const [x1, y1] = arm.from;
  const [x2, y2] = arm.to;
  const length = Math.hypot(x2 - x1, y2 - y1);
  const part = (pick * 50) % 1;
  const along = dot.depth;
  const edge = part < 0.45;
  const wide = 0.12 * (edge ? Math.sign(dot.spread) : dot.spread);
  const nx = (y1 - y2) / length;
  const ny = (x2 - x1) / length;
  const reach = along * (length + 0.24) - 0.12;
  dot.x = x1 + ((x2 - x1) / length) * reach + nx * wide;
  dot.y = y1 + ((y2 - y1) / length) * reach + ny * wide;
  const shine = Math.max(0, Math.sin(dot.x * 3 - time * 1.4)) ** 6;
  dot.light = (edge ? 1.05 : 0.6) + 0.5 * shine;
  dot.accent = 1;
  if (edge && part < 0.25) return lerp(-0.14, 0.14, part * 4);
  return edge ? 0.14 : part < 0.85 ? 0.14 : -0.14;
}

// Thirty payments on the outer ring settle in turn; the inner ring runs the other way.
function coins(dot: Star, time: number, pick: number): number {
  const index = Math.floor(pick * 54) - 24;
  const outer = index >= 0;
  const angle = outer ? (index / 30) * turn + time * 0.05 : (index / 24) * turn - time * 0.07;
  const r = outer ? 1.13 : 0.92;
  disc(dot, outer ? 0.085 : 0.06, (pick * 54) % 1);
  dot.x += r * Math.sin(angle);
  dot.y -= r * Math.cos(angle);
  dot.accent = outer && index < (time * 2.2) % 36 ? 1 : 0;
  dot.light *= 0.8 + 0.5 * dot.accent;
  return outer ? 0 : -0.25;
}

/** Every payment settled, one coin after another, around a single tick. */
export const tick: Model = (time) => (dot, pick) =>
  pick < 0.5 ? bar(dot, time, pick * 2) : coins(dot, time, pick * 2 - 1);
