import type { Part } from './solid';
import { slab, walls } from './walls';

export function shaft(): Part[] {
  return [
    walls({
      low: 0.5,
      high: 2.72,
      half: (t) => 0.06 + 0.13 * (1 - t) ** 1.7,
      light: 0.5,
      ribs: 4,
      weight: 2,
    }),
    walls({
      low: 2.72,
      high: 2.82,
      half: (t) => 0.07 + 0.1 * t,
      light: 0.9,
      ribs: 5,
      weight: 0.24,
    }),
    walls({ low: 2.82, high: 2.9, half: () => 0.17, light: 0.7, ribs: 9, weight: 0.22 }),
    walls({ low: 2.9, high: 3.03, half: (t) => 0.1 - 0.02 * t, light: 0.7, ribs: 3, weight: 0.14 }),
    slab(2.9, 0.17, 0.08, 0.8),
  ];
}

// The cup around the foot of the tower, wide at the top.
export function bowl(): Part[] {
  return [
    walls({
      low: 0.14,
      high: 0.5,
      half: (t) => 0.2 + 0.46 * t ** 1.9,
      light: 0.5,
      ribs: 9,
      weight: 1.35,
    }),
    walls({ low: 0.5, high: 0.57, half: () => 0.66, light: 0.8, ribs: 22, weight: 0.4 }),
    slab(0.57, 0.66, 0.5, 0.55),
  ];
}

export function steps(): Part[] {
  return [0, 1, 2].flatMap((i) => {
    const half = 0.62 + i * 0.16;
    const top = 0.14 - i * 0.047;
    return [
      walls({ low: top - 0.047, high: top, half: () => half, light: 0.5, ribs: 30, weight: 0.24 }),
      slab(top, half, 0.3, 0.45),
    ];
  });
}
