import { formatPoint } from '@shared/svg/format-point';
import type { WheelPose } from '../../../interfaces/wheel-pose.interface';
import type { WheelRim } from '../../../interfaces/wheel-rim.interface';
import { formatRimPoint } from './format-rim-point';

const { sin, cos, PI } = Math;

/** Enters at the top left, winds around the rim and pulls in to the hub. */
export function traceCoil(pose: WheelPose, rim: WheelRim, t: number): string {
  const { spin, hubX, hubY } = pose;
  const { x, y, radiusX, radiusY, arc } = rim;
  const end = arc - PI / 2;
  const crown = y - radiusY;
  const tangent = formatPoint(
    x + radiusX * (cos(end) - 0.56 * sin(end)),
    y + radiusY * (sin(end) + 0.56 * cos(end)),
  );
  const tension = formatPoint(hubX - 178 + 101 * cos(spin), hubY + 171 * sin(spin - t));
  return (
    `M0 0C0 ${133 + 120 * t} ${formatPoint(x - 236, crown)} ${formatPoint(x, crown)}` +
    `A${formatPoint(radiusX, radiusY)} 0 1 1 ${formatRimPoint(rim, end)}` +
    `C${tangent} ${tension} ${formatPoint(hubX, hubY)}`
  );
}
