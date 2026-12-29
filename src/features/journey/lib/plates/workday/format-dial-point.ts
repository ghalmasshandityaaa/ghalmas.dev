import { formatPoint } from '@shared/svg/format-point';

/** Polar coordinates around the clock's axis, anticlockwise from three o'clock. */
export function formatDialPoint(angle: number, radius: number): string {
  return formatPoint(500 + radius * Math.cos(angle), 491 - radius * Math.sin(angle));
}
