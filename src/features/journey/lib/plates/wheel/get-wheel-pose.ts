import { TAU } from '../../../constants/tau.constant';
import type { WheelPose } from '../../../interfaces/wheel-pose.interface';

export function getWheelPose(progress: number): WheelPose {
  const spin = progress * TAU * 1.35;
  const yaw = 174 * Math.sin(progress * TAU);
  return {
    progress,
    spin,
    yaw,
    hubX: 500 + yaw * 0.32,
    hubY: 490 + 38 * Math.sin(spin),
    radius: 436 - Math.hypot(yaw, 28),
  };
}
