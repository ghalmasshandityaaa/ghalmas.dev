import { at } from '@shared/lib/at';
import { clamp } from '@shared/math/clamp';
import { onLand, shores } from './coast';
import type { Grain, Next } from './solid';

export const jakarta = [106.8, -6.2] as const;
// Places a message could come from, as longitude and latitude.
const origins = [
  [139.7, 35.7],
  [151.2, -33.9],
  [77.2, 28.6],
  [121.5, 31.2],
  [55.3, 25.2],
  [36.8, -1.3],
  [126.9, 37.5],
  [28, -26.2],
  [174.8, -36.9],
  [103.8, 1.4],
  [13.4, 52.5],
  [115.9, -31.9],
] as const;

// What a grain on the globe belongs to.
export const [ground, link, ripple, beam, limb] = [0, 1, 2, 3, 4] as const;

function pin(grain: Grain, lon: number, lat: number, height = 1): void {
  const turn = ((lon - jakarta[0]) * Math.PI) / 180;
  const rise = (lat * Math.PI) / 180;
  grain.x = height * Math.cos(rise) * Math.sin(turn);
  grain.y = -height * Math.sin(rise);
  grain.z = height * Math.cos(rise) * Math.cos(turn);
}

function surface(grain: Grain, next: Next): void {
  const kind = next();
  if (kind < 0.24) {
    const { x, y, dx, dy } = at(shores, Math.floor(next() * shores.length));
    const t = next();
    pin(grain, x + dx * t + (next() - 0.5) * 0.5, y + dy * t + (next() - 0.5) * 0.5);
    grain.light = 0.5 + 0.45 * next();
    return;
  }
  // An even spread over the sphere, including the far side that turns into view.
  let lon = next() * 360 - 180;
  let lat = (Math.asin(next() * 2 - 1) * 180) / Math.PI;
  for (let tries = 0; kind < 0.8 && tries < 14 && !onLand(lon, lat); tries++) {
    lon = next() * 150 + 35;
    lat = (Math.asin(next() * 1.6 - 0.7) * 180) / Math.PI;
  }
  if (kind >= 0.8) {
    if (next() < 0.5) lon = Math.round(lon / 15) * 15;
    else lat = Math.round(lat / 15) * 15;
    grain.light = 0.5;
  } else grain.light = onLand(lon, lat) ? 0.45 + 0.6 * next() : 0.1;
  pin(grain, lon, lat);
}

function arc(grain: Grain, next: Next): void {
  const [lon, lat] = at(origins, Math.floor(next() * origins.length));
  pin(grain, lon, lat);
  const { x, y, z } = grain;
  pin(grain, ...jakarta);
  const gap = Math.acos(clamp(x * grain.x + y * grain.y + z * grain.z, -1, 1));
  const t = next();
  const a = Math.sin((1 - t) * gap) / Math.sin(gap);
  const b = Math.sin(t * gap) / Math.sin(gap);
  const height = 1 + 0.3 * gap * Math.sin(Math.PI * t) + (next() - 0.5) * 0.008;
  grain.x = (x * a + grain.x * b) * height;
  grain.y = (y * a + grain.y * b) * height;
  grain.z = (z * a + grain.z * b) * height;
  grain.part = link;
  // Offset each arc's signal so messages keep arriving one by one.
  grain.u = t + ((lon * 0.137) % 1);
  grain.light = 0.6;
  grain.accent = 1;
}

/** Land, sea grid, message routes and the signals around Jakarta. */
export function place(grain: Grain, next: Next): void {
  const kind = next();
  if (kind < 0.66) surface(grain, next);
  else if (kind < 0.82) arc(grain, next);
  else {
    grain.part = kind < 0.89 ? ripple : kind < 0.91 ? beam : limb;
    grain.u = next();
    grain.x = next() * Math.PI * 2;
    grain.y = (next() + next() - 1) ** 3;
    grain.accent = grain.part === limb ? 0.25 : 1;
  }
}
