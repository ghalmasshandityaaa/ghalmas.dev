import { samples, strips, type Surface } from './surfaces';

function scatter(index: number): number {
  const value = Math.sin(index * 13.676) * 43758.5453;
  return value - Math.floor(value);
}

export interface Dot {
  u: number;
  row: number;
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  weight: number;
  goal: [number, number, number];
}

export function cloud(surface: Surface): Dot[] {
  return Array.from({ length: samples * strips }, (_, i) => {
    const u = (i % samples) / samples;
    const row = Math.floor(i / samples);
    const goal = surface(u, row);
    const spread = 0.003 + 1.75 * scatter(i + 25) ** 24;
    return {
      u,
      row,
      x: goal[0],
      y: goal[1],
      z: goal[2],
      dx: spread * (scatter(i + 1) - 0.5),
      dy: spread * (scatter(i + 2) - 0.5),
      weight: scatter(i + 3),
      goal,
    };
  });
}
