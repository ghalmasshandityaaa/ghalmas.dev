import { random } from '../../random';
import type { Star } from '../star';
import { type Lens, place } from './camera';
import { stride } from './nebula';

const rays = 13;

// Unequal spokes, each thinning towards its tip.
function ray(field: Float32Array, i: number, next: () => number): void {
  const spoke = Math.floor(next() * rays);
  const angle = spoke * 2.39996 + 0.9 * Math.sin(spoke * 5.1);
  const reach = 0.35 + 0.95 * Math.abs(Math.sin(spoke * 2.7 + 0.6));
  const along = next() ** 1.4;
  const across = (next() - next()) * (0.007 + 0.07 * along);
  const r = 0.03 + reach * along;
  field[i] = r * Math.cos(angle) - across * Math.sin(angle);
  field[i + 1] = r * Math.sin(angle) + across * Math.cos(angle);
  field[i + 3] = 0.4 * (1 - along) ** 1.3 + 0.02;
  field[i + 4] = 0.6 * (1 - along) ** 5;
  field[i + 5] = Math.floor((spoke * 256) / rays);
}

/** Interleaved like the nebula, in units of the starburst's reach. */
export function core(count: number): Float32Array {
  const field = new Float32Array(count * stride);
  const next = random(53);
  for (let i = 0; i < field.length; i += stride) {
    const kind = next();
    if (kind < 0.5) {
      ray(field, i, next);
      continue;
    }
    const nucleus = kind < 0.56;
    const r = nucleus ? 0.05 * next() ** 1.5 : 0.75 * next() ** 2.2;
    const angle = next() * 2 * Math.PI;
    field[i] = r * Math.cos(angle);
    field[i + 1] = r * Math.sin(angle);
    field[i + 3] = nucleus ? 1.1 : 0.42 * (1 - r) ** 2.5;
    field[i + 4] = nucleus ? 1 : 1 / (1 + 260 * r * r);
    field[i + 5] = Math.floor(next() * 256);
  }
  return field;
}

export function shine(light: Float32Array, lens: Lens, swell: Float32Array) {
  const { glow } = lens;
  return (dot: Star, i: number): void => {
    place(dot, (light[i] ?? 0) * glow, (light[i + 1] ?? 0) * glow, lens);
    dot.light = (light[i + 3] ?? 0) * (1 + 0.25 * (swell[light[i + 5] ?? 0] ?? 0));
    dot.accent = light[i + 4] ?? 0;
  };
}
