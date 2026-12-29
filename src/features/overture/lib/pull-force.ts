import type { Pull } from '../interfaces/pull.interface';

/** Falls off smoothly from the pull's strength at the pointer to 0 at its reach. */
export function pullForce(dx: number, dy: number, pull: Readonly<Pull>): number {
  const weight = Math.max(0, 1 - (dx * pull.scaleX) ** 2 - (dy * pull.scaleY) ** 2);
  return weight * weight * pull.strength;
}
