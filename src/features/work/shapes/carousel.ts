import { at } from '@shared/lib/at';
import { hris } from './hris';
import { market } from './market';
import { payments } from './payments';
import { put, turn, wave } from './primitives';
import type { Model } from './solid';
import { video } from './video';
import { warehouse } from './warehouse';

const exhibits = [
  { model: market, size: 0.36 },
  { model: payments, size: 0.52 },
  { model: warehouse, size: 0.52 },
  { model: video, size: 0.52 },
  { model: hris, size: 0.46 },
];

/** All five projects on one turning floor. */
export const carousel: Model = (time) => {
  const places = exhibits.map(({ model, size }) => ({ place: model(time), size }));
  const spin = time * 0.11;
  return (dot, pick) => {
    if (pick < 0.74) {
      const slot = (pick / 0.74) * exhibits.length;
      const index = Math.floor(slot);
      const angle = (index / exhibits.length) * turn + spin;
      const { place, size } = at(places, index);
      const z = place(dot, slot % 1) * size;
      put(dot, Math.cos(angle) * 1.3, -0.1, size);
      return Math.sin(angle) * 1.15 + z;
    }
    // Rings on the floor, with a green sweep passing under the exhibits.
    const ring = Math.sqrt(0.03 + ((pick - 0.74) / 0.26) * 0.97);
    const r = (Math.round(ring * 24) / 24) * 1.95;
    const beat = wave(dot.phase / turn - time * 0.07 + r * 0.16, 0.16);
    dot.x = r * Math.cos(dot.phase);
    dot.y = 0.38 + 0.025 * Math.sin(r * 9 - time * 1.6);
    dot.light = (0.6 + 0.25 * Math.sin(r * 9 - time * 1.6) + 0.5 * beat) * (1.15 - ring * 0.6);
    dot.accent = beat;
    return r * Math.sin(dot.phase);
  };
};
