import { lerp } from '@features/flight/render/project';
import type { Star } from '@features/flight/render/star';
import { at } from '@shared/lib/at';
import { turn } from './primitives';
import type { Model } from './solid';

const water = -0.3;
const corners = 9;
// A small peak above the water, a far wider body below it.
const rings = [
  { y: -1.02, r: 0.03 },
  { y: -0.76, r: 0.24 },
  { y: -0.52, r: 0.34 },
  { y: water, r: 0.56 },
  { y: -0.02, r: 0.9 },
  { y: 0.34, r: 0.98 },
  { y: 0.7, r: 0.66 },
  { y: 1.05, r: 0.08 },
];
const mesh = rings.map(({ y, r }, level) =>
  Array.from({ length: corners + 1 }, (_, i) => {
    const corner = (i % corners) * 2.4 + level * 1.7;
    const angle = (i + 0.35 * Math.sin(corner * 2) * (i % corners ? 1 : 0)) * (turn / corners);
    const radius = r * (1 + 0.2 * Math.sin(corner * 3));
    const tilt = y === water ? 0 : 0.07 * Math.cos(corner * 5);
    return { x: radius * Math.cos(angle), y: y + tilt, z: radius * Math.sin(angle) };
  }),
);

function sea(dot: Star, time: number, pick: number): number {
  const ring = Math.round(Math.sqrt(0.04 + pick) * 20) / 20;
  const r = 0.5 + ring * 1.3;
  const roll = Math.sin(r * 13 - time * 1.5 + Math.sin(dot.phase * 3));
  dot.x = r * Math.cos(dot.phase);
  dot.y = water + 0.018 * roll;
  dot.light = (0.6 + 0.35 * roll) * (1.15 - ring * 0.7);
  return r * Math.sin(dot.phase) * 0.9;
}

// The flat cuts of the ice, row by row, each held by four corners of the mesh.
const cuts = rings.slice(1).flatMap((_, row) =>
  Array.from({ length: corners }, (_, column) => ({
    a: at(at(mesh, row), column),
    b: at(at(mesh, row), column + 1),
    c: at(at(mesh, row + 1), column),
    d: at(at(mesh, row + 1), column + 1),
  })),
);

function ice(dot: Star, cell: number, u: number, v: number): number {
  const { a, b, c, d } = at(cuts, cell);
  dot.x = lerp(lerp(a.x, b.x, u), lerp(c.x, d.x, u), v);
  dot.y = lerp(lerp(a.y, b.y, u), lerp(c.y, d.y, u), v);
  return lerp(lerp(a.z, b.z, u), lerp(c.z, d.z, u), v);
}

/** The call is the part above the water. Most of the app sits below. */
export const iceberg: Model = (time) => {
  const [c, s] = [Math.cos(time * 0.12), Math.sin(time * 0.12)];
  return (dot, pick) => {
    if (pick < 0.22) return sea(dot, time, pick * 4.3);
    const tip = pick < 0.44;
    const level = tip ? (pick - 0.22) * (3 / 0.22) : 3 + (pick - 0.44) * (4 / 0.56);
    const row = Math.floor(level);
    const column = Math.floor((dot.phase / turn) * corners);
    // A third of the grains trace the edges of each cut; the rest fill it.
    const seam = dot.depth < 0.34;
    const u = dot.depth < 0.17 ? 0 : (dot.spread + 1) / 2;
    const v = seam && dot.depth >= 0.17 ? 0 : level % 1;
    const z = ice(dot, row * corners + column, u, v);
    const { x } = dot;
    const deep = z * c + x * s;
    dot.x = x * c - z * s;
    dot.accent = Number(tip);
    const shade = 0.2 + 0.55 * Math.abs(Math.sin(column * 2.1 + row * 1.3));
    dot.light = seam ? 1 : shade;
    if (deep < 0) dot.light *= 0.12;
    return deep;
  };
};
