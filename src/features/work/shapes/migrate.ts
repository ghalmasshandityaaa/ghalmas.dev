import { lerp } from '@features/flight/render/project';
import type { Star } from '@features/flight/render/star';
import { smoothStep } from '@shared/math/smooth-step';
import { turn } from './primitives';
import type { Model } from './solid';

// The old framework: a loop of cable, wound round itself.
function loop(dot: Star, time: number): number {
  const ring = dot.depth * turn;
  const wind = Math.round((dot.phase / turn) * 9) * (turn / 9) + ring * 3 + time * 0.3;
  const r = 0.5 + 0.17 * Math.cos(wind);
  dot.x = r * Math.cos(ring) - 1.12;
  dot.y = r * Math.sin(ring);
  dot.light = 0.55;
  return 0.17 * Math.sin(wind);
}

// The new one: three by three modules on each side, each with a clear edge.
function modules(dot: Star, pick: number): number {
  const side = Math.floor(dot.depth * 3);
  const slot = (dot.phase / turn) * 9;
  const cell = Math.floor(slot);
  let a = (dot.depth * 3) % 1;
  let b = slot % 1;
  const edge = (pick * 41) % 1;
  if (edge < 0.3) a = Math.round(a);
  else if (edge < 0.6) b = Math.round(b);
  const across = ((cell % 3) + 0.06 + a * 0.88) / 3 - 0.5;
  const down = (Math.floor(cell / 3) + 0.06 + b * 0.88) / 3 - 0.5;
  dot.x = 1.02 + (side === 0 ? 0.5 : across);
  dot.y = side === 1 ? -0.5 : down;
  dot.light = edge < 0.6 ? 0.9 : 0.4;
  if (side === 2) return 0.5;
  return side === 0 ? across : down;
}

/** Grain by grain, the old backend is rebuilt as the new one. */
export const migrate: Model = (time) => (dot, pick) => {
  const p = (pick + time * 0.05) % 1;
  const moved = smoothStep((p - 0.36) / 0.24);
  const fade = Math.min(1, p * 20, (1 - p) * 20);
  const z = loop(dot, time);
  const { x, y, light } = dot;
  const deep = modules(dot, pick);
  const flight = Math.sin(moved * Math.PI);
  dot.x = lerp(x, dot.x, moved);
  dot.y = lerp(y, dot.y, moved) - flight * (0.45 + 0.3 * dot.spread);
  dot.light = (lerp(light, dot.light, moved) + flight * 0.3) * fade;
  dot.accent = smoothStep(moved * 3);
  return lerp(z, deep, moved) + flight * 0.5 * Math.cos(dot.phase);
};
