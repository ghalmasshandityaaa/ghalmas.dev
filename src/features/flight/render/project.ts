import type { Cloud } from '../types';
import type { Star } from './star';

export type Path = (dot: Star, offset: number) => void;

// Offsets step by four. Keep one in 32 particles on the conductor across every cut.
export function signal(offset: number): boolean {
  return offset % 128 === 4;
}

export function anchor({ box, points }: Cloud): Path {
  return (dot, i) => {
    dot.x = box.x + (points[i] ?? 0) * box.width;
    dot.y = box.y + (points[i + 1] ?? 0) * box.height;
    dot.light = points[i + 2] ?? 0;
    dot.accent = points[i + 3] ?? 0;
  };
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function morph(a: Path, b: Path, amount: number | ((dot: Star, i: number) => number)): Path {
  if (amount === 0) return a;
  if (amount === 1) return b;
  return (dot, i) => {
    const t = typeof amount === 'number' ? amount : amount(dot, i);
    if (t === 0 || t === 1) {
      (t === 0 ? a : b)(dot, i);
      return;
    }
    a(dot, i);
    const { x, y, light, accent } = dot;
    b(dot, i);
    dot.x = lerp(x, dot.x, t);
    dot.y = lerp(y, dot.y, t);
    // Long transfers spread their light over the shutter rather than a noisy sheet of dots.
    const distance = typeof amount === 'number' ? 0 : Math.abs(dot.x - x) + Math.abs(dot.y - y);
    dot.light = lerp(light, dot.light, t) / (1 + distance * (1 - t) * 0.04);
    dot.accent = lerp(accent, dot.accent, t);
  };
}

export function pulse(u: number, head: number): number {
  const age = head - u;
  return Math.max(0, 1 - (age - Math.floor(age)) * 7) ** 3;
}
