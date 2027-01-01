import { type Grain, type Part } from './solid';

interface Tower {
  low: number;
  high: number;
  /** Half the width at height 0..1 of this part. */
  half: (rise: number) => number;
  light: number;
  ribs: number;
  weight: number;
}

// Four walls around the axis. Their number travels along, so the shape can darken the far side.
export function walls({ low, high, half, light, ribs, weight }: Tower): Part {
  return {
    weight,
    place: (u, v, w): Grain => {
      const face = Math.floor(v * 4);
      const inner = v * 4 - face;
      const edge = w < 0.22;
      const rib = (Math.floor(inner * ribs) + 0.5) / ribs;
      const across = edge ? (inner < 0.5 ? -1 : 1) : (w < 0.5 ? rib : inner) * 2 - 1;
      const reach = half(u);
      const [x, z] = spun(face, across * reach, reach);
      return [x, low + (high - low) * u, z, edge ? 1.3 : w < 0.5 ? light * 1.4 : light, 0, 1, face];
    },
  };
}

function spun(face: number, x: number, z: number): readonly [number, number] {
  if (face === 0) return [x, z];
  if (face === 1) return [z, -x];
  return face === 2 ? [-x, -z] : [-z, x];
}

// A square slab seen from above, brighter at its rim.
export function slab(y: number, half: number, weight: number, light = 0.5): Part {
  return {
    weight,
    place: (u, v, w) => {
      if (w > 0.6) return [(u - 0.5) * 2 * half, y, (v - 0.5) * 2 * half, light * 0.5];
      const [x, z] = spun(Math.floor(v * 4), (u - 0.5) * 2 * half, half);
      return [x, y, z, light * 1.8];
    },
  };
}
