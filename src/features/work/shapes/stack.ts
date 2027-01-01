import { turn, wave } from './primitives';
import type { Model } from './solid';

/** One turning platter per technology, threaded on a single shaft. */
export function stack(layers: number): Model {
  return (time) => (dot, pick) => {
    if (pick < 0.06) {
      const beat = wave(dot.depth * 2 - time * 0.4, 0.25);
      dot.x = 0.05 * Math.cos(dot.phase);
      dot.y = dot.depth * 2.1 - 1.05;
      dot.light = 0.6 + 0.6 * beat;
      dot.accent = 1;
      return 0.05 * Math.sin(dot.phase);
    }
    const slot = ((pick - 0.06) / 0.94) * layers;
    const index = Math.floor(slot);
    const part = slot % 1;
    const live = Math.max(0, Math.cos(time * 0.9 - (index * turn) / layers)) ** 8;
    const spin = time * (index % 2 ? 0.25 : -0.2);
    const wide = 1 - 0.12 * (index % 3);
    let r = wide;
    let angle = dot.phase;
    let y = dot.spread * 0.03;
    dot.light = 0.8;
    if (part > 0.34 && part < 0.66) {
      r = wide * (Math.round(1.5 + dot.depth * 4) / 6.5);
      y = -0.03;
      dot.light = 0.65;
    } else if (part >= 0.66) {
      // Every platter has its own number of spokes.
      const spokes = 7 + index * 4;
      r = wide * (0.2 + 0.8 * dot.depth);
      angle = (Math.floor((dot.phase / turn) * spokes) / spokes) * turn;
      y = -0.03;
      dot.light = 0.75;
    }
    const z = r * Math.sin(angle + spin);
    dot.x = r * Math.cos(angle + spin);
    dot.y = 0.86 - (index / (layers - 1)) * 1.72 + y;
    dot.accent = live > 0.3 ? 1 : 0;
    dot.light *= (0.8 + 0.7 * live) * (z < 0 ? 0.5 : 1);
    return z;
  };
}
