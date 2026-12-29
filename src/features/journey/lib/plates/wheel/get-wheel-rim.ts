import { TAU } from '../../../constants/tau.constant';
import type { WheelPose } from '../../../interfaces/wheel-pose.interface';
import type { WheelRim } from '../../../interfaces/wheel-rim.interface';

/** A single open arc, from a coiled spring to an almost closed rim. */
export function getWheelRim({ progress, spin, yaw, radius }: WheelPose, t: number): WheelRim {
  const winding = 0.5 - 0.5 * Math.cos(TAU * progress - 0.88 * t);
  return {
    x: 500 + yaw * (2 * t - 1),
    y: 488 + 31 * Math.sin(spin - t),
    radiusX: radius - 36 * t,
    radiusY: 416 - 43 * t,
    arc: Math.PI * (1.19 + 0.8 * winding),
  };
}
