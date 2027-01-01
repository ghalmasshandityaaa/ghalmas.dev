import type { Star } from '../star';
import { type Lens, place, rim } from './camera';
import { span } from './cavern';

function read(field: Float32Array, i: number): number {
  return field[i] ?? 0;
}

/** Projects the dust, gathering whatever a fold hides along the lip in front of it. */
export function drift(dust: Float32Array, lens: Lens, swell: Float32Array) {
  const { focal, shutter, travel, far } = lens;
  return (dot: Star, i: number): void => {
    const ahead = read(dust, i + 2) - travel;
    const depth = (ahead - Math.floor(ahead)) * span + rim;
    const clear = read(dust, i + 6) - depth;
    let scale = focal / depth;
    // Fade on the grain's own depth, even on a lip, so recycled dust returns from the dark.
    let haze = Math.min(1, far - depth, (depth - rim) * 4);
    let edge = 1.8;
    if (clear < 0) {
      // Sight lines to a hidden grain and its lip meet as it appears, so the switch is seamless.
      const lip = depth - read(dust, i + 8);
      scale = (focal * read(dust, i + 7)) / lip;
      haze = Math.min(haze, (read(dust, i + 9) - lip + 0.2) * 5, (lip - rim) * 4);
    } else edge = Math.max(1, 1.8 - 1.6 * clear);
    if (haze <= 0) {
      dot.x = dot.y = dot.light = 0;
      return;
    }
    scale *= 1 + 0.018 * read(swell, read(dust, i + 5));
    place(dot, read(dust, i) * scale, read(dust, i + 1) * scale, lens);
    dot.light = (read(dust, i + 3) * shutter * edge * haze) / depth;
    dot.accent = read(dust, i + 4);
  };
}
