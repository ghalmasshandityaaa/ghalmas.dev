import { lerp } from '@features/flight/render/project';
import type { Star } from '@features/flight/render/star';
import { at } from '@shared/lib/at';
import { ball, turn, wave } from './primitives';
import type { Model } from './solid';

// Parallels and meridians hold the shape together.
function globe(dot: Star, spin: number): number {
  const parallel = dot.depth < 0.5;
  const y = parallel ? Math.round(dot.spread * 6) / 6.5 : dot.spread;
  const angle = spin + (parallel ? dot.phase : Math.round((dot.phase / turn) * 14) * (turn / 14));
  const r = Math.sqrt(1 - y * y);
  const z = r * Math.sin(angle);
  dot.x = r * Math.cos(angle);
  dot.y = y;
  dot.light = z > 0 ? 0.55 : 0.2;
  return z;
}

/** A turning globe with one node per technology, all of them linked. */
export function network(size: number): Model {
  const links = Array.from({ length: size }, (_, a) =>
    Array.from({ length: a }, (_, b) => ({ a, b })),
  ).flat();
  return (time) => {
    const nodes = Array.from({ length: size }, (_, i) => {
      const y = 1 - ((i + 0.5) / size) * 2;
      const r = Math.sqrt(1 - y * y);
      const angle = i * 2.39996 + time * 0.16;
      return { x: r * Math.cos(angle), y, z: r * Math.sin(angle) };
    });
    return (dot, pick) => {
      if (pick < 0.3) {
        const slot = (pick / 0.3) * size;
        const index = Math.floor(slot);
        const { x, y, z } = at(nodes, index);
        const deep = ball(dot, index % 2 ? 0.12 : 0.17);
        dot.x += x;
        dot.y += y;
        dot.accent = index % 2;
        return z + deep;
      }
      if (pick > 0.78) return globe(dot, time * 0.16);
      const slot = ((pick - 0.3) / 0.48) * links.length;
      const index = Math.floor(slot);
      const { a, b } = at(links, index);
      const from = at(nodes, a);
      const to = at(nodes, b);
      const beat = wave(dot.depth - time * 0.3 + index * 0.37, 0.12);
      dot.x = lerp(from.x, to.x, dot.depth) + dot.spread * 0.006;
      dot.y = lerp(from.y, to.y, dot.depth) + 0.006 * Math.cos(dot.phase);
      dot.accent = beat > 0 ? 1 : 0;
      dot.light = 0.6 + 0.8 * beat;
      return lerp(from.z, to.z, dot.depth);
    };
  };
}
