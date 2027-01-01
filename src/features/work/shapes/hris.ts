import type { Star } from '@features/flight/render/star';
import { at } from '@shared/lib/at';
import { clock } from './clock';
import { disc } from './primitives';
import type { Model } from './solid';

const stacks = [
  { x: 0.42, z: 0.75, coins: 4 },
  { x: 0.9, z: 0.3, coins: 7 },
  { x: 1.34, z: -0.2, coins: 11 },
] as const;
const coins = stacks.flatMap(({ x, z, coins }) =>
  Array.from({ length: coins + 1 }, (_, i) => ({
    x,
    z,
    y: 0.86 - i * 0.1,
    top: i >= coins - 1,
    loose: i === coins,
  })),
);

function pile(dot: Star, time: number, pick: number): number {
  const slot = pick * coins.length;
  const { x, y, z, top, loose } = at(coins, Math.floor(slot));
  const part = slot % 1;
  const wall = part < 0.25;
  // Coins lower down show only the front of their rims past the ones around them.
  disc(dot, 0.24, top ? part : part * 0.5);
  const deep = dot.y;
  const drop = loose ? (1 - ((time * 0.5 + x) % 1)) ** 2 : 0;
  const shown = deep < 0 && !top ? 0.15 : 1;
  if (wall) dot.light = 0.3 + 0.25 * Math.sin(dot.phase * 40);
  dot.x += x;
  dot.y = y - drop * 0.9 + (wall ? dot.spread * 0.038 : Math.sign(dot.spread - 0.2) * 0.04);
  dot.accent = loose ? 1 : 0;
  dot.light *= shown * (1 - drop * 0.7);
  return z + deep;
}

/** Hours on the clock turning into coins before payday. */
export const hris: Model = (time) => (dot, pick) => {
  if (pick > 0.55) return pile(dot, time, (pick - 0.55) / 0.45);
  const z = clock(dot, time, pick / 0.55);
  dot.x = dot.x * 1.25 - 0.5;
  dot.y = dot.y * 1.25 - 0.06;
  return z;
};
