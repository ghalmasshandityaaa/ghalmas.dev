import { formatPoint } from '@shared/svg/format-point';

/** From the hub, under the wheel and back to the left edge. */
export function traceWheelExit(yaw: number): string {
  return (
    `S${formatPoint(669 + yaw, 884)} ${formatPoint(351 + yaw, 909)}` +
    `C${formatPoint(147 + yaw * 0.4, 927)} 0 800 0 1000`
  );
}
