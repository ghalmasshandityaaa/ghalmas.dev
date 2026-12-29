import type { LoopLayout } from '../../interfaces/loop-layout.interface';
import type { Point } from '../../types/point.type';

const { PI, cos, sin } = Math;

/** A point on the centre lane, `turn` laps from the top of the left straight. */
export function getLoopPoint(layout: LoopLayout, turn: number): Point {
  const { middle, radius, distance, slope } = layout;
  const arc = radius * (2 * PI - 2 * slope);
  const straight = 2 * Math.sqrt(distance ** 2 - radius ** 2);
  const lap = (((turn % 1) + 1) % 1) * 2;
  // The second half of the lap repeats the first on the other lobe.
  const side = lap < 1 ? -1 : 1;
  const run = (lap % 1) * (arc + straight);
  if (run < arc) {
    const angle = slope + run / radius;
    return [500 + side * (distance - radius * cos(angle)), middle - radius * sin(angle)];
  }
  const reach = (run - arc) / straight - 0.5;
  return [500 - side * reach * straight * sin(slope), middle - reach * straight * cos(slope)];
}
