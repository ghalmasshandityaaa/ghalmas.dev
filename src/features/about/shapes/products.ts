import { database } from './database';
import { lens } from './lens';
import { page } from './page';
import { play } from './play';
import { solid, type Part, type Shape } from './solid';

/** Grains from this tag up belong to one of the six streams between the two sides. */
const stream = 20;
const streams = 6;

// Six streams leave the database, cross over and arrive in the page.
function wires(from: readonly [number, number], to: readonly [number, number]): Part[] {
  const upright = Math.abs(to[0] - from[0]) < Math.abs(to[1] - from[1]);
  return Array.from({ length: streams }, (_, i) => {
    const lane = (i - 2.5) * 0.12;
    return {
      weight: 0.16,
      place: (u, v, w) => {
        const ease = u * u * (3 - 2 * u);
        const sag = Math.sin(u * Math.PI) * lane * 1.5 + lane * 0.5 + (v - 0.5) * 0.02;
        const x = from[0] + (to[0] - from[0]) * (upright ? ease : u) + (upright ? sag : 0);
        const y = from[1] + (to[1] - from[1]) * (upright ? u : ease) + (upright ? 0 : sag);
        return [x, y, (w - 0.5) * 0.05, 0.5, 0, stream + i, u];
      },
    };
  });
}

function build(upright: boolean): Float32Array {
  const site = upright ? ([-0.08, 0.62] as const) : ([-0.98, 0.02] as const);
  const store = upright ? ([0.24, -0.92] as const) : ([1.22, -0.02] as const);
  return solid([
    ...page(site[0], site[1]),
    ...database(store[0], store[1]),
    ...(upright
      ? wires([store[0], store[1] + 0.5], [site[0] - 0.1, site[1] - 0.58])
      : wires([store[0] - 0.56, 0], [site[0] + 0.72, 0])),
  ]);
}

/** A browser window and a database, with data travelling between them. */
export function products(): Shape {
  const made: Partial<Record<'wide' | 'tall', Float32Array>> = {};
  return (box, { time }) => {
    const upright = box.width < box.height * 1.3;
    const points = (made[upright ? 'tall' : 'wide'] ??= build(upright));
    const put = lens({
      box,
      size: upright ? [1.85, 2.85] : [3.75, 1.5],
      yaw: Math.sin(time * 0.4) * 0.1,
      pitch: 0.12 + Math.sin(time * 0.31) * 0.03,
    });
    return play(points, put, (grain) => {
      const { tag } = grain;
      if (!tag) return;
      // One packet per stream; the card or the drum lights up as it passes.
      const age = ((time * 0.24 + (tag % streams) * 0.37) % 1.35) - grain.extra;
      const lit = age > 0 ? Math.max(0, 1 - age * (tag < stream ? 3 : 7)) : 0;
      grain.light += lit * 0.8;
      if (lit > 0.06) grain.accent = 1;
    });
  };
}
