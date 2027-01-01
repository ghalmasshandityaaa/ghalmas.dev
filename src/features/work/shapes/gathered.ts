import { lerp } from '@features/flight/render/project';
import { smoothStep } from '@shared/math/smooth-step';
import { face, put, turn, wave } from './primitives';
import type { Model } from './solid';

/** Twenty lines of code bases running into one crate with room for all of them. */
export const gathered: Model = (time) => (dot, pick) => {
  if (pick > 0.52) {
    const slot = ((pick - 0.52) / 0.48) * 3;
    const side = Math.floor(slot);
    const deep = face(dot, side, slot % 1);
    // Shelves and bays: five levels of four.
    if (slot % 1 > 0.36 && dot.phase < 4.5) {
      dot.light = 0.9;
      if (side !== 1 && dot.phase < 2.6) dot.y = Math.round(dot.y * 5 - 0.5) / 5 + 0.1;
      else if (side !== 0) dot.x = Math.round(dot.x * 4) / 4;
    }
    dot.accent = 1;
    put(dot, 0.95, 0, 1.15);
    return deep * 1.15;
  }
  const lane = Math.floor((pick / 0.52) * 20);
  const u = dot.depth;
  const pull = 1 - smoothStep(u * 1.15);
  const angle = (lane / 20) * turn;
  dot.x = lerp(-1.9, 0.4, u) + dot.spread * 0.01;
  dot.y = Math.sin(angle) * (0.1 + 0.85 * pull) + 0.012 * Math.cos(dot.phase);
  const beat = wave(u * 1.5 - time * 0.3 + lane * 0.37, 0.14);
  dot.accent = beat > 0 ? 1 : 0;
  dot.light = 0.38 + 0.9 * beat;
  return Math.cos(angle) * (0.1 + 0.8 * pull);
};
