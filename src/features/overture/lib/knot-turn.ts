import type { WirePose } from '../interfaces/wire-pose.interface';

/** How far the part of the sheet that owns this knot has opened. */
export function knotTurn(knot: number, pose: Readonly<WirePose>): number {
  if (knot < 2) return pose.crest;
  return knot < 5 ? pose.loop : pose.rise;
}
