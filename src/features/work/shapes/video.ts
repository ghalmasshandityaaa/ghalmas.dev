import type { Star } from '@features/flight/render/star';
import { disc, frame, wave } from './primitives';
import type { Model } from './solid';

const screen = [1.02, 0.64] as const;
const inset = [0.24, 0.15] as const;

// A voice moving as a ring: three loops, each with its own overtones.
function voice(dot: Star, time: number, pick: number): number {
  const loop = Math.floor(pick * 4);
  const loud = 0.6 + 0.4 * Math.sin(time * 2.3) * Math.sin(time * 1.1);
  const swing =
    Math.sin(dot.phase * (5 + loop) + time * 2) *
    Math.sin(dot.phase * 3 - time * (1.4 + loop * 0.3));
  const r = 0.2 + loop * 0.06 + 0.085 * loud * swing + dot.spread * 0.009;
  dot.x = r * Math.cos(dot.phase) * 1.1;
  dot.y = r * Math.sin(dot.phase) - 0.06;
  dot.light = 1 - loop * 0.14;
  dot.accent = loop === 0 ? 1 : 0;
  return 0.1 + loop * 0.05;
}

function picture(dot: Star, time: number): number {
  const row = Math.round(dot.depth * 46) / 46;
  const x = dot.spread;
  const glow = Math.sin(x * 4 + time * 0.7 + row * 5) * Math.sin(row * 7 - time * 0.5 + x * 2);
  dot.x = x * (screen[0] - 0.05);
  dot.y = (row * 2 - 1) * (screen[1] - 0.05);
  dot.light = 0.2 + 0.75 * Math.max(0, glow);
  return 0;
}

// The second window and the call controls sit just in front of the picture.
function controls(dot: Star, time: number, pick: number): number {
  if (pick < 0.3) {
    frame(dot, inset, pick / 0.3);
  } else if (pick < 0.6) {
    const bar = Math.floor(dot.depth * 13);
    const height = 0.02 + 0.08 * Math.abs(Math.sin(bar * 1.7 + time * 3) * Math.sin(bar + time));
    dot.x = (bar / 6 - 1) * 0.17 + ((dot.depth * 13) % 1) * 0.014;
    dot.y = dot.spread * height;
    dot.light = 0.9;
    dot.accent = 1;
  } else {
    const button = Math.floor((pick - 0.6) * 10);
    disc(dot, 0.062, (pick * 10) % 1);
    dot.x += (button - 1.5) * 0.19;
    dot.y += 0.5;
    dot.accent = button === 3 ? 1 : 0;
    return 0.16;
  }
  dot.x += 0.7;
  dot.y += 0.4;
  return 0.2;
}

/** A live session on screen, with the signal leaving it in waves. */
export const video: Model = (time) => (dot, pick) => {
  if (pick < 0.2) {
    frame(dot, screen, pick * 5);
    dot.light = 1;
    return dot.depth < 0.5 ? 0.04 : -0.05;
  }
  if (pick < 0.52) return picture(dot, time);
  if (pick < 0.68) return voice(dot, time, (pick - 0.52) / 0.16);
  if (pick < 0.84) return controls(dot, time, (pick - 0.68) / 0.16);
  const slot = ((pick - 0.84) / 0.16) * 5;
  const age = (Math.floor(slot) + time * 0.4) % 5;
  const size = 1.08 + age * 0.17;
  frame(dot, screen, slot % 1);
  dot.x *= size;
  dot.y *= size;
  dot.light = 0.8 * (1 - age / 5) * Math.min(1, age * 2);
  dot.accent = wave(dot.phase / 6.283 - time * 0.2, 0.2) > 0 ? 1 : 0;
  return -0.14 - age * 0.28;
};
