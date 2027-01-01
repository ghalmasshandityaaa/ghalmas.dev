import type { Star } from '@features/flight/render/star';

export const turn = Math.PI * 2;
// Right, top, front: lit from above so that a crate reads as solid.
const shade = [0.5, 0.85, 0.3] as const;

/** One visible side of a unit cube, drawn mostly along its edges. */
export function face(dot: Star, side: number, pick: number): number {
  let a = dot.depth - 0.5;
  let b = dot.spread * 0.5;
  dot.light = shade[side] ?? 0;
  if (pick < 0.36) {
    const end = pick % 0.18 < 0.09 ? -0.5 : 0.5;
    if (pick < 0.18) a = end;
    else b = end;
    dot.light = 1.1;
  }
  if (side === 0) {
    dot.x = 0.5;
    dot.y = a;
    return b;
  }
  dot.x = a;
  dot.y = side === 1 ? -0.5 : b;
  return side === 1 ? b : 0.5;
}

/** The three sides of a unit cube that face the viewer. */
export function crate(dot: Star, pick: number): number {
  const side = pick * 3;
  return face(dot, Math.floor(side), side % 1);
}

/** Resizes the model written so far and moves it to x, y. Scale the returned depth yourself. */
export function put(dot: Star, x: number, y: number, size: number): void {
  dot.x = x + dot.x * size;
  dot.y = y + dot.y * size;
}

export function ball(dot: Star, radius: number): number {
  const ring = Math.sqrt(1 - dot.spread * dot.spread);
  const z = ring * Math.sin(dot.phase);
  dot.x = radius * ring * Math.cos(dot.phase);
  dot.y = radius * dot.spread;
  // The rim catches the light and the far side stays dark.
  dot.light = z < 0 ? 0.14 : 0.42 + 0.75 * (1 - z) ** 2;
  return radius * z;
}

/** A flat coin seen from any side: bright rim, faint face. */
export function disc(dot: Star, radius: number, pick: number): void {
  const rim = pick < 0.5;
  const r = radius * (rim ? 1 : Math.sqrt(dot.depth));
  dot.x = r * Math.cos(dot.phase);
  dot.y = r * Math.sin(dot.phase);
  dot.light = rim ? 0.95 : 0.5;
}

/** The outline of a rounded rectangle with half-sizes w and h. */
export function frame(dot: Star, [w, h]: readonly [number, number], pick: number): void {
  const flat = pick * (w + h) < w;
  const sign = dot.phase < Math.PI ? -1 : 1;
  const x = flat ? dot.spread * w : sign * w;
  const y = flat ? sign * h : dot.spread * h;
  const r = Math.min(w, h) * 0.2;
  const over = Math.hypot(Math.max(0, Math.abs(x) - w + r), Math.max(0, Math.abs(y) - h + r));
  const pull = over > r ? r / over : 1;
  dot.x = Math.sign(x) * Math.min(Math.abs(x), w - r + (Math.abs(x) - w + r) * pull);
  dot.y = Math.sign(y) * Math.min(Math.abs(y), h - r + (Math.abs(y) - h + r) * pull);
  dot.light = 0.8;
}

/** 1 at the head of a wave that runs along u, fading behind it. */
export function wave(u: number, tail: number): number {
  return Math.max(0, 1 - (u - Math.floor(u)) / tail);
}
