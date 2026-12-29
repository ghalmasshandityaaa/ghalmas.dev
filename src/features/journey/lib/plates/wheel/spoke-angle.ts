import { LAST_SPOKE } from '../../../constants/last-spoke.constant';
import { TAU } from '../../../constants/tau.constant';

const { sin, PI } = Math;

export function spokeAngle(index: number, arc: number, spin: number): number {
  const u = index / LAST_SPOKE;
  return arc * (u + 0.08 * sin(PI * u) * sin(u * TAU - spin)) - PI / 2;
}
