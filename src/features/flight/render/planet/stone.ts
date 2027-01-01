import { at } from '@shared/lib/at';
import { noise } from './texture';

// Clockwise profiles in hundredths of a block. The broken crowns face the sunrise.
const profiles = [
  [-43, -29, -16, -50, 24, -42, 39, -12, 50, 31, 17, 48, -32, 37, -48, 14],
  [-48, -17, -20, -45, 25, -51, 49, -30, 34, 29, -2, 49, -32, 42, -45, 6],
  [-41, -35, -22, -49, 13, -44, 47, -14, 38, 40, -8, 49, -38, 31, -48, 9],
  [-46, -25, -18, -41, 16, -51, 42, -32, 50, 12, 25, 44, -13, 50, -36, 28],
  [-49, -12, -23, -50, 21, -43, 43, -19, 45, 29, 8, 48, -28, 41, -41, 18],
  [-37, -36, 2, -49, 45, -30, 48, 1, 32, 38, -9, 46, -46, 23, -41, -6],
];

export function stone(points: Float32Array, i: number, next: () => number): void {
  const id = (i / 4) % 6;
  const rock = at(profiles, id);
  const edge = Math.floor(next() * 8) * 2;
  const ax = at(rock, edge);
  const ay = at(rock, edge + 1);
  const dx = at(rock, (edge + 2) % 16) - ax;
  const dy = at(rock, (edge + 3) % 16) - ay;
  const sun = Math.max(0, ((id < 3 ? dy : -dy) * 0.9 + dx * 0.42) / Math.hypot(dx, dy));
  const kind = next();
  const chip = kind < 0.07;
  const t = chip ? 0.38 + 0.12 * next() : next();
  const r = chip ? 1.18 + 0.15 * next() : kind < 0.2 ? 1 - 0.06 * next() ** 2 : Math.sqrt(next());
  const x = (r * (ax + t * dx)) / 100;
  const y = (r * (ay + t * dy)) / 100;
  const u = id * 13 + 9 * x + y * 2;
  const crack = noise(u, y * 7);
  const strata = noise(u * 3, 51 * y - 12 * x + crack);
  const grit = noise(u * 12, y * 93);
  const rim = Math.max(0, 1 - (1 - r) * 16);
  const bevel = r > 0.63 + 0.19 * crack + 0.06 * strata;
  const face = bevel ? 0.38 + 1.27 * sun : 0.13 + 0.46 * r * r;
  const patina = 0.94 + 0.54 * crack + 0.66 * strata + 0.42 * grit;
  points[i] = x + 0.044 * crack + 0.014 * grit;
  points[i + 1] = y + 0.024 * strata - 0.012 * crack;
  points[i + 2] = Math.max(0.04, patina * (chip ? 0.7 : face + 0.88 * rim));
  points[i + 3] = Math.min(1, 0.06 + 0.13 * sun + 0.64 * sun * rim);
}
