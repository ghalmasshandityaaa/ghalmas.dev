import { random } from '../../random';
import { lerp } from '../project';

const lattice = Float32Array.from({ length: 128 * 128 }, random(937));

/** One fixed random value in ±1 for each whole coordinate. */
export function grain(x: number, y: number): number {
  return (lattice[(x & 127) + ((y & 127) << 7)] ?? 0) * 2 - 1;
}

// Continuous across facets so a fault can cut through several faces of a rock.
export function noise(x: number, y: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const a = lerp(grain(i, j), grain(i + 1, j), x - i);
  const b = lerp(grain(i, j + 1), grain(i + 1, j + 1), x - i);
  return lerp(a, b, y - j);
}

/** An even, permanent spot on the ground for each grain: x in ±0.54, depth in 0..1. */
export function scatter(index: number): [number, number] {
  const x = ((index * 0.7548776662) % 1) - 0.5 + 0.005 * noise(index, index >> 7);
  const z = ((index * 0.5698402911) % 1) + 0.005 * noise(index, (index >> 7) + 64);
  return [x * 1.08, Math.abs(z)];
}
