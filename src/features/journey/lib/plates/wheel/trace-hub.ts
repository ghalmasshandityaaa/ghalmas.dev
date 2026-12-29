import { formatPoint } from '@shared/svg/format-point';

/** Concentric rings around the axle. */
export function traceHub(x: number, y: number): string {
  let ink = '';
  for (let r = 28; r <= 68; r += 8) {
    ink += `M${formatPoint(x, y - r)}a${r} ${r} 0 1 1 0 ${r * 2}a${r} ${r} 0 1 1 0 ${-r * 2}`;
  }
  return ink;
}
