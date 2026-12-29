import type { Circle } from '../../interfaces/circle.interface';

/** Where two overlapping circles cross above their centres, as an angle on each. */
export function crossCircles(a: Circle, b: Circle): [onA: number, onB: number] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  const along = (distance ** 2 + a.r ** 2 - b.r ** 2) / (2 * distance);
  const up = Math.sign(dx) * Math.sqrt(a.r ** 2 - along ** 2);
  const x = (along * dx + up * dy) / distance;
  const y = (along * dy - up * dx) / distance;
  return [Math.atan2(y, x), Math.atan2(y - dy, x - dx)];
}
