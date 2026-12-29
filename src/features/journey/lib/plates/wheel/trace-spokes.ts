import { formatPoint } from '@shared/svg/format-point';
import { LAST_SPOKE } from '../../../constants/last-spoke.constant';
import type { WheelPose } from '../../../interfaces/wheel-pose.interface';
import type { WheelRim } from '../../../interfaces/wheel-rim.interface';
import { formatRimPoint } from './format-rim-point';
import { spokeAngle } from './spoke-angle';

const { sin, cos } = Math;

/** Spokes cross in pairs, laced from the rim to the edge of the hub. */
export function traceSpokes({ spin, yaw, hubX, hubY }: WheelPose, rim: WheelRim): string {
  let ink = '';
  for (let i = 0; i <= LAST_SPOKE; i++) {
    const angle = spokeAngle(i, rim.arc, spin);
    const bow = angle + yaw * 0.004;
    const lace = angle + (i % 2 ? 1.05 : -1.05) + 0.82 * sin(spin);
    ink +=
      `M${formatRimPoint(rim, angle)}` +
      `Q${formatPoint(hubX + 193 * cos(bow), hubY + 185 * sin(bow))}` +
      ` ${formatPoint(hubX + 68 * cos(lace), hubY + 68 * sin(lace))}`;
  }
  return ink;
}
