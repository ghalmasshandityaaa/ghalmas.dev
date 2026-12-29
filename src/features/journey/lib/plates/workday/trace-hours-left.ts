import { formatDialPoint } from './format-dial-point';

/** Nested arcs fill the part of the dial still ahead of the hand. */
export function traceHoursLeft(sweep: number): string {
  let ink = '';
  for (let i = 0; i < 15; i++) {
    const r = 375 - i * (3 + i * 0.82);
    const angle = sweep * (1 - 0.049 * i);
    ink += `M${formatDialPoint(angle, r)}A${r} ${r} 0 0 1 ${formatDialPoint(0, r)}`;
  }
  return ink;
}
