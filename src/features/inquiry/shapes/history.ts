import { at } from '@shared/lib/at';
import { smoothStep } from '@shared/math/smooth-step';
import type { Grain, Next } from './solid';

interface Lane {
  from: number;
  length: number;
  y: number;
  z: number;
  /** Distance between commits. */
  gap: number;
}

// The graph repeats after this length, so history can keep scrolling past.
export const period = 6;
const trunk: Lane = { from: 0, length: period, y: 0, z: 0, gap: 0.5 };
const lanes: readonly Lane[] = [
  trunk,
  { from: 0, length: 3.5, y: -0.42, z: 0.35, gap: 0.5 },
  { from: 0.5, length: 2.5, y: -0.86, z: -0.1, gap: 0.5 },
  { from: 0.75, length: 3, y: 0.5, z: 0.4, gap: 0.5 },
  { from: 1.5, length: 3, y: 0.98, z: -0.35, gap: 0.6 },
  { from: 2, length: 3.5, y: -1.3, z: -0.5, gap: 0.5 },
  { from: 3, length: 2.5, y: -0.6, z: -0.55, gap: 0.5 },
  { from: 3.5, length: 2.5, y: 0.42, z: -0.3, gap: 0.5 },
  { from: 4, length: 3, y: -0.98, z: 0.45, gap: 0.6 },
  { from: 4.5, length: 2.5, y: 0.8, z: 0.3, gap: 0.5 },
];
const ramp = 0.95;

/** 0 on the trunk, 1 out on the lane: every branch leaves the trunk and merges back. */
function leave({ length }: Lane, along: number): number {
  return smoothStep(along / ramp) * smoothStep((length - along) / ramp);
}

// Commits sit at even steps, apart from the ends where a branch joins the trunk.
function commitAt({ length, gap }: Lane, main: boolean, next: Next): number {
  const first = Number(!main);
  return (first + Math.floor(next() * (Math.round(length / gap) - first))) * gap;
}

// The climb away from the trunk is longer than it looks along the axis, so it takes more grains.
function lineAt({ length }: Lane, next: Next): number {
  if (next() < 0.65) return next() * length;
  return next() < 0.5 ? next() * ramp : length - next() * ramp;
}

function ring(grain: Grain, next: Next, main: boolean): void {
  const angle = next() * Math.PI * 2;
  const full = next() < 0.7 ? 1 : 0.5 * Math.sqrt(next());
  const radius = (main ? 0.105 : 0.072) * full + (next() - 0.5) * 0.01;
  grain.x = radius * Math.cos(angle);
  grain.y = radius * Math.sin(angle);
  grain.light = 0.7 + 0.5 * next();
}

function tube(grain: Grain, next: Next, main: boolean): void {
  const angle = next() * Math.PI * 2;
  const radius = (main ? 0.034 : 0.019) + (next() - 0.5) * 0.01;
  grain.y = radius * Math.sin(angle);
  grain.z = radius * Math.cos(angle);
  grain.light = (0.62 - 0.42 * Math.sin(angle)) * (0.7 + 0.5 * next());
}

/** A trunk with branches that leave it, collect commits and merge back. */
export function place(grain: Grain, next: Next): void {
  const main = next() < 0.2;
  const index = main ? 0 : 1 + Math.floor(next() * (lanes.length - 1));
  const lane = at(lanes, index);
  const commit = next() < 0.34;
  const along = commit ? commitAt(lane, main, next) : lineAt(lane, next);
  (commit ? ring : tube)(grain, next, main);
  const open = main ? 0 : leave(lane, along);
  grain.x += lane.from + along;
  grain.y += lane.y * open;
  grain.z += lane.z * open;
  grain.u = along / period + index * 0.27;
  grain.accent = main || (commit && index % 3 === 0) ? 1 : 0;
}
