import { crate, put } from './primitives';
import type { Model } from './solid';

const before = 15;
const after = 4;

/** One slab per minute: fifteen for the legacy engine, four for the new one. */
export const bars: Model = (time) => (dot, pick) => {
  if (pick > 0.9) {
    const ring = Math.round(dot.depth * 9) / 9;
    dot.x = (0.5 + ring) * Math.cos(dot.phase);
    dot.y = 0.92;
    dot.light = 0.3 * (1.1 - ring);
    return (0.5 + ring) * Math.sin(dot.phase);
  }
  const slot = (pick / 0.9) * (before + after);
  const index = Math.floor(slot);
  const fast = index >= before;
  const minute = fast ? index - before : index;
  const z = crate(dot, slot % 1);
  const beat = Math.sin(time * (fast ? 3 : 0.8) - minute * (fast ? 1.4 : 0.42));
  dot.y *= 0.14;
  put(dot, fast ? 0.56 : -0.52, 0.86 - minute * 0.122, 0.68);
  dot.accent = fast ? 1 : 0;
  dot.light *= (fast ? 1.1 : 0.75) + 0.3 * beat;
  return z * 0.68;
};
