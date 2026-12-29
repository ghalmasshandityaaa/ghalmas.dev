import { LAST_SPOKE } from '../../../constants/last-spoke.constant';
import type { WheelRim } from '../../../interfaces/wheel-rim.interface';
import { nodeAt } from '@shared/svg/node-at';
import { formatRimPoint } from './format-rim-point';
import { spokeAngle } from './spoke-angle';

/** Every fifth spoke carries a node where it meets the rim. */
export function traceSpokeNodes(rim: WheelRim, spin: number): string {
  let dots = '';
  for (let i = 0; i <= LAST_SPOKE; i += 5) {
    dots += nodeAt(formatRimPoint(rim, spokeAngle(i, rim.arc, spin)));
  }
  return dots;
}
