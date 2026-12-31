import type { Pointer } from '../types';

export interface View {
  width: number;
  height: number;
  time: number;
}

// A low-discrepancy distribution gives each index a permanent orbit and parallax depth.
export class Star {
  readonly phase: number;
  readonly depth: number;
  readonly spread: number;
  readonly grain: number;
  x = 0;
  y = 0;
  light = 0;
  accent = 0;
  dx = 0;
  dy = 0;

  constructor(index: number) {
    this.phase = ((index * 0.85667488) % 1) * 2 * Math.PI;
    this.depth = (index * 0.73389185) % 1;
    this.spread = ((index * 0.62870672) % 1) * 2 - 1;
    this.grain = (index * 0.53859725) % 1;
  }
}

export function stardust(dot: Star, view: View): void {
  const drift = dot.phase + view.time * (0.12 + dot.grain * 0.1);
  dot.x = view.width * (0.5 + dot.spread * 0.5) + 14 * Math.sin(drift);
  dot.y = view.height * dot.depth + 9 * Math.cos(drift);
  dot.light = (0.11 + dot.grain ** 4 * 0.42) * (0.75 + 0.25 * Math.cos(drift * 7));
  dot.accent = dot.grain > 0.85 ? 1 : 0;
}

export function breezeRadius(width: number, height: number): number {
  return Math.min(55, width * 0.09, height * 0.1);
}

export function breeze(pointer: Pointer, view: View, elapsed: number): (dot: Star) => void {
  const radius = breezeRadius(view.width, view.height);
  const attack = 1 - Math.exp(-elapsed * 19);
  const decay = Math.exp(-elapsed * 5.5);
  return (dot) => {
    const x = dot.x - pointer.x;
    const y = dot.y - pointer.y;
    const near = 1 - (x * x + y * y) / (radius * radius);
    if (near > 0 && pointer.force > 0) {
      const theta = dot.phase + view.time * (1 + dot.grain);
      const push = pointer.force * near * near;
      const arc = 0.35 + 0.6 * Math.sin(theta);
      const scale =
        (push * radius * (0.15 + 0.24 * dot.depth)) / Math.max(1, Math.sqrt(x * x + y * y));
      const scatter = push * radius * (0.12 + 0.18 * dot.grain);
      dot.dx += ((x - y * arc) * scale + scatter * Math.cos(theta) - dot.dx) * attack;
      dot.dy += ((y + x * arc) * scale + scatter * Math.sin(theta) - dot.dy) * attack;
      dot.light *= 1 - 0.94 * push;
    } else if (Math.abs(dot.dx) + Math.abs(dot.dy) > 0.001) {
      dot.dx *= decay;
      dot.dy *= decay;
    } else {
      dot.dx = dot.dy = 0;
      return;
    }
    dot.x += dot.dx;
    dot.y += dot.dy;
  };
}
