import type { Star } from '@features/flight/render/star';
import { turn } from './primitives';

function hand(dot: Star, angle: number, length: number): number {
  const along = length * (dot.depth * 1.12 - 0.12);
  const wide = dot.spread * 0.018 * (1.3 - dot.depth);
  dot.x = along * Math.sin(angle) + wide * Math.cos(angle);
  dot.y = -along * Math.cos(angle) + wide * Math.sin(angle);
  dot.light = 1;
  return 0.1;
}

function ticks(dot: Star, pick: number): number {
  const tick = Math.floor(dot.depth * 60);
  const long = tick % 5 === 0;
  const r = 0.65 - (long ? 0.11 : 0.045) * pick;
  const angle = (tick / 60) * turn + dot.spread * (long ? 0.02 : 0.006);
  dot.x = r * Math.sin(angle);
  dot.y = -r * Math.cos(angle);
  dot.light = 0.9;
  return 0.09;
}

// The hours just worked trail the minute hand in green.
function dial(dot: Star, minute: number): number {
  const r = 0.52 * Math.sqrt(dot.depth);
  const behind = (minute - dot.phase) / turn;
  const worked = behind - Math.floor(behind) < 0.38;
  dot.x = r * Math.sin(dot.phase);
  dot.y = -r * Math.cos(dot.phase);
  dot.accent = worked ? 1 : 0;
  dot.light = worked ? 0.9 : 0.24;
  return 0.08;
}

/** A clock of radius 0.7, its minute hand running fast. */
export function clock(dot: Star, time: number, pick: number): number {
  const minute = time * 0.5;
  if (pick < 0.08) return hand(dot, 0.9 + minute / 12, 0.38);
  if (pick < 0.19) {
    dot.accent = 1;
    return hand(dot, minute, 0.58);
  }
  if (pick < 0.42) return ticks(dot, (pick - 0.19) / 0.23);
  if (pick < 0.74) return dial(dot, minute);
  const r = 0.7 + 0.012 * dot.spread;
  dot.x = r * Math.sin(dot.phase);
  dot.y = -r * Math.cos(dot.phase);
  dot.light = 0.85;
  return 0.09 * Math.sign(dot.depth - 0.5);
}
