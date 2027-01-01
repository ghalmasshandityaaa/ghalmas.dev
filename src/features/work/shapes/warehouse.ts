import { at } from '@shared/lib/at';
import { face, put } from './primitives';
import type { Model } from './solid';

// Twenty crates, highest at the back so that none hides another.
const heights = [
  [4, 3, 2],
  [3, 2, 2],
  [2, 1, 1],
];
const crates = heights.flatMap((row, z) =>
  row.flatMap((height, x) => Array.from({ length: height }, (_, y) => ({ x, y, z, height }))),
);
const size = 0.46;
const tall = (x: number, z: number) => heights[z]?.[x] ?? 0;
const sides = crates.flatMap(({ x, y, z, height }) => {
  const open = [tall(x + 1, z) <= y, y === height - 1, tall(x, z + 1) <= y];
  return open.flatMap((seen, side) =>
    seen ? [{ x: (x - 1) * size, y: 0.66 - y * size, z: (z - 1) * size, side, top: open[1] }] : [],
  );
});

/** Twenty crates stacked on a grid, one being picked at a time. */
export const warehouse: Model = (time) => {
  const turnOf = Math.floor(time / 2) * 4;
  const lift = Math.sin(((time / 2) % 1) * Math.PI) ** 2 * 0.3;
  const tops = crates.filter(({ y, height }) => y === height - 1);
  const picked = at(tops, turnOf % tops.length);
  return (dot, pick) => {
    if (pick > 0.9) {
      const along = dot.phase < Math.PI;
      const line = Math.round(dot.spread * 7) / 7;
      dot.x = (along ? dot.depth * 2 - 1 : line) * 1.5;
      dot.y = 0.9;
      dot.light = 0.34;
      return (along ? line : dot.depth * 2 - 1) * 1.5;
    }
    const slot = (pick / 0.9) * sides.length;
    const { x, y, z, side, top } = at(sides, Math.floor(slot));
    const deep = face(dot, side, slot % 1) * size * 0.93;
    put(dot, x, y, size * 0.93);
    if (top && x === (picked.x - 1) * size && z === (picked.z - 1) * size) {
      dot.accent = 1;
      dot.light *= 1.2;
      dot.y -= lift;
    }
    return z + deep;
  };
};
