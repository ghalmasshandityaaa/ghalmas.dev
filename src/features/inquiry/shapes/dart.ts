import { at } from '@shared/lib/at';
import { face, type Grain, type Next } from './solid';

export const followers = 15;
export const streams = 11;
const nose = [1.25, -0.02, 0] as const;
const keel = [-0.82, 0.44, 0] as const;
const wings = [-1, 1].map((side) => ({
  tip: [-1, -0.1, side * 0.94] as const,
  fold: [-0.9, 0, side * 0.1] as const,
  light: side > 0 ? 0.95 : 0.6,
}));

function dart(grain: Grain, next: Next): void {
  const { tip, fold, light } = at(wings, next() < 0.55 ? 1 : 0);
  const seam = next() < 0.2;
  const body = next() < 0.34;
  const edges = body ? [nose, keel, fold] : [nose, tip, fold];
  // Turn the triangle so that seams run along all three of its edges.
  const turn = Math.floor(next() * 3);
  face(grain, next, [...edges.slice(turn), ...edges.slice(0, turn)], seam);
  grain.light = (seam ? 0.95 : body ? 0.34 : light) * (0.6 + 0.6 * next());
  grain.accent = body && seam ? 1 : 0;
}

/** Part 0 is the lead plane, higher parts follow it, and negative parts drift in slipstreams. */
export function place(grain: Grain, next: Next): void {
  const kind = next();
  if (kind < 0.66) {
    dart(grain, next);
    grain.part = kind < 0.45 ? 0 : 1 + Math.floor(next() * followers);
    return;
  }
  const lane = Math.floor(next() * streams);
  grain.part = -1 - lane;
  grain.u = next();
  grain.y = (next() + next() + next() - 1.5) * 0.7;
  grain.light = 0.24 + 0.9 * next() ** 3;
  grain.accent = lane % 3 === 1 ? 1 : 0;
}
