import { lerp } from '@features/flight/render/project';
import { crate, disc, put, wave } from './primitives';
import type { Model } from './solid';

const jobs = 17;
const lane = (u: number) => -1.35 * Math.cos(u * 3 * Math.PI);

/** Jobs waiting in line along a winding lane, each taken through the worker at the front. */
export const queue: Model = (time) => (dot, pick) => {
  if (pick < 0.56) {
    const slot = (pick / 0.56) * jobs;
    const u = ((Math.floor(slot) + time * 0.3) / jobs) % 1;
    const z = crate(dot, slot % 1);
    const size = 0.27 * Math.min(1, u * 14, (1 - u) * 14);
    const taken = u > 0.84;
    put(dot, lane(u), 0.16 - size / 2 - 0.02 * Math.sin(time * 4 + u * 40), size);
    dot.accent = taken ? 1 : 0;
    dot.light *= taken ? 1.25 : 0.95;
    return lerp(-1.5, 1.1, u) + z * size;
  }
  if (pick < 0.86) {
    const u = dot.depth;
    const rung = dot.phase > 4;
    const at = rung ? Math.round(u * 110) / 110 : u;
    const beat = wave(at * 3 - time * 0.3, 0.2);
    dot.x = lane(at);
    dot.y = 0.2;
    dot.accent = beat;
    dot.light = (rung ? 0.3 : 0.7) + 0.4 * beat;
    return lerp(-1.5, 1.1, at) + 0.19 * (rung ? dot.spread : Math.sign(dot.spread));
  }
  // The worker: three gates around the end of the lane.
  const gate = Math.floor(((pick - 0.86) / 0.14) * 3);
  disc(dot, 0.36 + 0.05 * Math.sin(time * 3 - gate), 0);
  const deep = dot.y;
  dot.y = dot.x;
  dot.x = lane(0.86 + gate * 0.045) + dot.spread * 0.015;
  dot.accent = 1;
  dot.light = 1;
  return lerp(-1.5, 1.1, 0.86 + gate * 0.045) + deep;
};
