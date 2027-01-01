import { dial } from '../observatory/scene';
import { noise, scatter } from './texture';

function ridge(u: number, v: number): number {
  const plate = noise(u, v);
  const fault = noise(3 * u + plate, 3 * v);
  const scree = noise(11 * u, 11 * v);
  const fold = Math.abs(plate + 0.38 * fault + 0.13 * scree);
  return 0.75 - fold + 0.24 * fault + 0.11 * scree;
}

function rock(points: Float32Array, i: number, x: number, z: number): void {
  const u = (x * 9) / (1 + z * 0.7);
  const v = 5 * z;
  const peak = ridge(u, v);
  const slope = peak - ridge(u - x * 0.1, v - 0.056);
  const sun = Math.max(0, slope * 5 + peak * 0.52);
  const dust = noise(27 * u, 31 * v);
  points[i + 1] = 0.5 * z * z - z * peak * 0.084;
  points[i + 2] = (0.09 + 1.4 * sun) * (0.93 + 0.68 * dust);
  points[i + 3] = 0.21 + 0.16 * dust;
}

function cloud(points: Float32Array, i: number, x: number, next: () => number): void {
  const layer = Math.floor(next() * 17);
  const wind = noise(x * 5, layer);
  const billow = noise(x * 16 + wind, layer * 3);
  const mist = noise(x * 53, layer * 7);
  const scatter = next() * 2 - 1;
  const z = (layer + 1.8 + 0.94 * wind + 0.38 * billow + 0.14 * mist + scatter ** 3) / 19;
  points[i + 1] = 0.52 * z * z;
  points[i + 2] = Math.max(0.03, 0.65 + wind + 0.81 * billow + 0.38 * mist - 0.37 * scatter);
  points[i + 3] = 0.05;
}

export function terrain(points: Float32Array, i: number, next: () => number): void {
  const share = i / points.length;
  if (share < dial) {
    const [x, z] = scatter(i / 4);
    points[i] = x;
    rock(points, i, x, z);
    return;
  }
  const x = (next() - 0.5) * 1.08;
  points[i] = x;
  if (next() < 0.5) {
    cloud(points, i, x, next);
  } else {
    const haze = next() * 2 - 1;
    const sun = 1 / (1 + x * x * 73);
    const edge = 0.003 * noise(x * 28, 0) + 0.0018 * noise(x * 91, 0);
    points[i + 1] = edge + (0.042 + 0.054 * sun) * haze ** 3;
    points[i + 2] = (0.92 + 2.8 * sun) * (1 - 0.85 * Math.abs(haze));
    points[i + 3] = 0.46 + 0.52 * sun;
  }
}
