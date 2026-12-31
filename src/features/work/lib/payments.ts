import type { Surface } from './surfaces';

const turn = Math.PI * 2;
export const coinRows = 32;

// Five bands of parallel strokes trace the Rp monogram through the same mesh as the dial.
function monogram(u: number, row: number): [number, number, number] {
  const stroke = ((row % 5) - 2) * 0.011;
  const angle = (u - 0.5) * Math.PI;
  const x = (0.167 + stroke) * Math.cos(angle);
  const y = (0.108 + stroke) * Math.sin(angle);
  const z = 0.09;
  if (row < 5) return [-0.25 + stroke, 0.16 - 0.37 * u, z];
  if (row < 10) return [-0.25 + x * 1.32, -0.102 + y, z];
  if (row < 15) return [-0.14 + 0.12 * u + stroke, 0.16 * u, z];
  if (row < 20) return [0.06 + stroke, -0.092 + 0.33 * u, z];
  return [0.06 + x * 1.18, 0.017 + y, z];
}

export const payments: Surface = (u, row) => {
  if (row < 25) return monogram(u, row);
  let radius = 0.48 + (row - 25) * 0.012;
  let angle = u * turn;
  if (row >= 72) {
    radius = 0.94 + (row - 72) * 0.006;
    angle *= 0.73;
  } else if (row >= coinRows) {
    const day = u * 30 + row * 0.618;
    radius = 0.68 + (row - coinRows) * 0.005;
    angle = (Math.floor(day) + (day % 1) * 0.76) * (turn / 30);
  }
  return [radius * Math.cos(angle), radius * Math.sin(angle), 0.04 * Math.cos(row * 0.3)];
};
