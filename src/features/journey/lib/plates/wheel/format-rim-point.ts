import { formatPoint } from '@shared/svg/format-point';
import type { WheelRim } from '../../../interfaces/wheel-rim.interface';

export function formatRimPoint({ x, y, radiusX, radiusY }: WheelRim, angle: number): string {
  return formatPoint(x + radiusX * Math.cos(angle), y + radiusY * Math.sin(angle));
}
