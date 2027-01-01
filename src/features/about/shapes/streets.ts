import { half, kind, side, tower } from './blocks';
import { hash, type Part } from './solid';

export const streets = Array.from({ length: side * 2 + 2 }, (_, i): Part => {
  const line = Math.floor(i / 2) - side / 2;
  return {
    weight: 0.42,
    place: (u, v) => {
      const along = (u - 0.5) * (side + 3);
      const [x, z] = i % 2 ? [along, line + (v - 0.5) * 0.06] : [line + (v - 0.5) * 0.06, along];
      return [x, 0, z, 0.3, 0, kind.street, hash(i)];
    },
  };
});

/** New crates come down onto these roofs. */
export const crates = [24, 34, 42, 46, 51, 57, 66].flatMap((index, order): Part[] => {
  const [cx, cz, height] = tower(index);
  const size = half * 0.62;
  return [0, 1, 2].map((axis) => ({
    weight: 0.2,
    place: (u, v, w) => {
      const span = (u - 0.5) * 2 * size;
      const a = v < 0.5 ? -size : size;
      const b = w < 0.5 ? -size : size;
      const [x, y, z] = axis === 0 ? [span, a, b] : axis === 1 ? [a, span, b] : [a, b, span];
      return [cx + x, height + size + 0.04 + y, cz + z, 1, 1, kind.crate, order / 7];
    },
  }));
});
