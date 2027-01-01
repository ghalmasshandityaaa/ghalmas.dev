import { smoothStep } from '@shared/math/smooth-step';
import type { Star, View } from '../star';
import { span } from './cavern';

/** Dust this close has left the frame, so it returns at the far end of the cavern. */
export const rim = 0.66;
const mouth = 15.7;

export interface Lens {
  cx: number;
  cy: number;
  focal: number;
  glow: number;
  shutter: number;
  travel: number;
  far: number;
  spin: number;
  turn: number;
}

/** Fly down the cavern from throat to throat, then out of its mouth towards the light. */
export function camera({ width, height, time }: View, p: number): Lens {
  const portrait = height > width;
  const horizon = smoothStep((p - 5.04) / 0.66);
  const dive = smoothStep((p - 0.6) / 0.4) * (1 - horizon);
  const stop = dive * (0.5 + 0.5 * Math.cos(2 * Math.PI * p));
  const sway = 0.1 * dive * Math.sin(p * 2.3);
  // Slow down inside each opening and hurry through the throat that follows.
  const pace = p - 0.11 * Math.sin(2 * Math.PI * p);
  const travel = 0.95 + 1.72 * pace + 5.2 * horizon + 0.05 * Math.sin(time * 0.23);
  // Bank so the widest side of each opening falls behind the print.
  const roll = 4.45 - 0.75 * Math.cos(Math.PI * p) + 0.035 * Math.sin(time * 0.17);
  return {
    // Hold the light in the gap between the type and the print.
    cx: width * (0.5 + (portrait ? sway : -0.05 * stop)),
    cy: height * (0.48 + (portrait ? 0.08 * stop : sway) + 0.1 * horizon),
    focal: (0.88 + 0.2 * stop) * Math.max(height * 0.86, width * 0.6),
    glow: Math.min(width, height) * (0.46 + 0.1 * dive - 0.12 * horizon),
    // The print has the dark to itself, so the walls around it can burn through its mask.
    shutter: 1.7 + 1.5 * stop,
    travel: travel / span,
    far: rim + Math.min(span, mouth - travel),
    spin: Math.sin(roll),
    turn: Math.cos(roll),
  };
}

export function place(dot: Star, x: number, y: number, lens: Lens): void {
  dot.x = lens.cx + x * lens.turn - y * lens.spin;
  dot.y = lens.cy + x * lens.spin + y * lens.turn;
}
