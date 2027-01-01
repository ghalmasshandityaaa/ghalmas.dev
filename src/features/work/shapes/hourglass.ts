import type { Star } from '@features/flight/render/star';
import { disc, turn } from './primitives';
import type { Model } from './solid';

const radius = (y: number) =>
  0.045 + 0.55 * Math.sin(Math.min(1, Math.abs(y) * 1.2) * 1.5708) ** 1.5;

function stand(dot: Star, pick: number): number {
  const { phase, depth, spread } = dot;
  if (pick < 0.78) {
    disc(dot, 0.72, pick / 0.78);
    const deep = dot.y;
    dot.y = Math.sign(spread) * (depth < 0.5 ? 1 : 1.07);
    return deep;
  }
  const post = Math.floor(depth * 4) * (turn / 4) + 0.4;
  dot.x = 0.66 * Math.cos(post) + 0.012 * Math.cos(phase);
  dot.y = spread;
  dot.light = 0.7;
  return 0.66 * Math.sin(post);
}

/** Price updates running through a glass: the wait at market close. */
export const hourglass: Model = (time) => {
  const run = (time / 16) % 1;
  const level = 0.78 * Math.sqrt(1 - run);
  const heap = 0.74 * Math.sqrt(run);
  return (dot, pick) => {
    const { phase, depth, spread } = dot;
    if (pick < 0.18) return stand(dot, pick / 0.18);
    let r = radius(spread);
    let y = spread;
    if (pick < 0.44) {
      // Glass is only bright where it curves away from the eye.
      dot.light = 0.14 + 1.1 * Math.abs(Math.cos(phase)) ** 5;
    } else if (pick < 0.5) {
      r = 0.016;
      y = ((depth + time * 0.9) % 1) * (1 - heap * 0.6);
      dot.light = 1;
    } else {
      const top = pick < 0.5 + 0.5 * (1 - run);
      const fill = Math.sqrt(depth);
      y = top ? -level * fill : 1 - heap * (1 - fill);
      r = Math.sqrt(Math.abs(spread)) * radius(y) * (top ? 0.95 : Math.min(0.95, 0.15 + fill));
      dot.light = 0.5;
    }
    dot.accent = pick < 0.44 ? 0 : 1;
    dot.x = r * Math.cos(phase);
    dot.y = y;
    return r * Math.sin(phase);
  };
};
