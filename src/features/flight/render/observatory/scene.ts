import { random } from '../../random';
import type { Star } from '../star';
import { bark } from './bark';
import { circle } from './circle';
import { ground } from './ground';
import { grove } from './grove';
import type { Sample, Stage } from './stage';

// Shares of the surface grains, in order: stones then trees, rock then flagstones, haze then dial.
export const floor = 0.46;
export const dial = 0.773;
export const motes = 0.985;

/** From here on the planet is gone and only the ritual floor is drawn. */
export const landed = 6.52;

function rise(point: Sample): void {
  const { next } = point;
  const radius = 0.4 * Math.sqrt(next());
  const angle = next() * 2 * Math.PI;
  point.x = radius * Math.sin(angle);
  point.z = radius * Math.cos(angle);
  point.light = 0.7 + 1.1 * next();
  point.accent = 1;
}

export function scene(count: number, stage: Stage): Float32Array {
  const field = new Float32Array(count * 6);
  const trees = grove(stage);
  const next = random(753);
  const point: Sample = { x: 0, y: 0, z: 0, light: 0, accent: 0, birth: 0, next };
  for (let i = 0; i < count; i++) {
    const fraction = i / count;
    point.y = 0;
    if (fraction < floor) bark(point, trees);
    else if (fraction < dial) ground(point, i, trees);
    else {
      if (fraction < motes) circle(point, (fraction - dial) / (motes - dial));
      else rise(point);
      point.x *= stage.radius;
      point.z *= stage.radius;
    }
    const { x, y, z, light, accent, birth } = point;
    field.set([x, y, z, light, accent, birth], i * 6);
  }
  return field;
}

/** Load a grain with its height in `y`, and return its depth. */
export function load(field: Float32Array, dot: Star, i: number): number {
  dot.x = field[i] ?? 0;
  dot.y = field[i + 1] ?? 0;
  dot.light = field[i + 3] ?? 0;
  dot.accent = field[i + 4] ?? 0;
  return field[i + 2] ?? 0;
}
