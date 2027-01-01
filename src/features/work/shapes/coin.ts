import type { Star } from '@features/flight/render/star';

// Five strokes spell Rp: the stem, bowl and leg of the R, then the stem and bowl of the p.
function monogram(dot: Star, stroke: number): number {
  const u = dot.depth;
  const wide = dot.spread * 0.027;
  const angle = (u - 0.5) * Math.PI;
  const x = (0.167 + wide) * Math.cos(angle);
  const y = (0.108 + wide) * Math.sin(angle);
  dot.light = 1;
  dot.accent = 1;
  if (stroke === 0) {
    dot.x = -0.25 + wide;
    dot.y = 0.16 - 0.37 * u;
  } else if (stroke === 1) {
    dot.x = -0.25 + x * 1.32;
    dot.y = -0.102 + y;
  } else if (stroke === 2) {
    dot.x = -0.14 + 0.12 * u + wide;
    dot.y = 0.16 * u;
  } else if (stroke === 3) {
    dot.x = 0.06 + wide;
    dot.y = -0.092 + 0.33 * u;
  } else {
    dot.x = 0.06 + x * 1.18;
    dot.y = 0.017 + y;
  }
  return 0.07;
}

/** A thick rupiah coin, facing front. */
export function coin(dot: Star, pick: number): number {
  if (pick < 0.4) return monogram(dot, Math.floor(pick * 12.5));
  const edge = pick < 0.66;
  const r = edge ? 0.5 : pick < 0.78 ? 0.43 : 0.43 * Math.sqrt(dot.depth);
  dot.x = r * Math.cos(dot.phase);
  dot.y = r * Math.sin(dot.phase);
  dot.light = edge ? 0.5 + 0.4 * Math.sin(dot.phase * 90) : pick < 0.78 ? 0.7 : 0.2;
  return edge ? dot.spread * 0.07 : 0.06;
}
