import { lerp } from '@features/flight/render/project';
import { at } from '@shared/lib/at';
import { ball, crate, put, turn, wave } from './primitives';
import type { Model } from './solid';

/** One backend in the middle, one line out to every service it talks to. */
export function hub(services: number): Model {
  return (time) => {
    const nodes = Array.from({ length: services }, (_, i) => {
      const angle = (i / services) * turn + time * 0.1 - 1;
      return { x: 1.15 * Math.cos(angle), y: 0.82 * Math.sin(angle), z: 0.6 * Math.sin(angle * 2) };
    });
    return (dot, pick) => {
      if (pick < 0.2) {
        const z = ball(dot, 0.34 + 0.012 * Math.sin(time * 2));
        dot.accent = 1;
        return z;
      }
      const slot = ((pick - 0.2) / 0.8) * services;
      const index = Math.floor(slot);
      const part = slot % 1;
      const { x, y, z } = at(nodes, index);
      if (part < 0.52) {
        const deep = crate(dot, part / 0.52) * 0.36;
        put(dot, x, y, 0.36);
        return z + deep;
      }
      const u = lerp(0.28, 0.84, dot.depth);
      const beat = wave(dot.depth - time * 0.45 + index * 0.31, 0.25);
      const r = 0.03 + 0.03 * beat;
      const bow = Math.sin(dot.depth * Math.PI) * 0.1;
      dot.x = x * u - y * bow + r * Math.cos(dot.phase);
      dot.y = y * u + x * bow + r * Math.sin(dot.phase);
      dot.accent = beat > 0 ? 1 : 0;
      dot.light = 0.6 + 0.7 * beat;
      return z * u;
    };
  };
}
