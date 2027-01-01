import { hash, type Grain, type Part, type Vec } from './solid';

export const [turn, tilt] = [-0.785, 0.4];
export const kind = { street: 1, crate: 2, lit: 3 } as const;
export const side = 9;
export const half = 0.37;
const middle = (side - 1) / 2;

// Place and height of each block. The tallest stand near the back, so the front stays open.
const towers = Array.from({ length: side * side }, (_, index): Vec => {
  const [x, z] = [(index % side) - middle, Math.floor(index / side) - middle];
  const back = Math.exp(-((x + 1.6) ** 2 + (z + 1.6) ** 2) / 14);
  return [x, z, 0.25 + hash(index) * 0.75 + back * (0.7 + 2.6 * hash(index + 300))];
});

export function tower(index: number): Vec {
  return towers[index] ?? [0, 0, 0];
}

export const blocks = Array.from({ length: side * side }, (_, i) => i);

// A grain on a wall: outlines bright, rows of windows inside.
function wall(u: number, v: number, w: number, height: number): readonly [number, number, number] {
  if (w < 0.2) return [u, v < 0.5 ? 0 : height, 0.88];
  if (w < 0.36) return [v < 0.5 ? 0 : 1, u * height, 0.88];
  const floors = Math.max(1, Math.round(height / 0.17));
  const column = Math.floor(u * 4);
  const level = Math.floor(v * floors);
  const x = (column + 0.22 + (u * 4 - column) * 0.56) / 4;
  return [x, ((level + 0.3 + (v * floors - level) * 0.42) / floors) * height, 0.95];
}

/** One building: a roof and the two walls that face the reader. */
export function block(index: number): Part[] {
  const [cx, cz, height] = tower(index);
  const walls = [0, 1].map((facing): Part => {
    return {
      weight: 0.26 + height * 0.62,
      place: (u, v, w): Grain => {
        const [along, y, light] = wall(u, v, w, height);
        const edge = (along - 0.5) * 2 * half;
        const lit =
          light > 0.9 && hash(index + Math.floor(along * 4) * 3 + Math.round(y * 30)) > 0.45;
        const shade = light * (facing ? 0.66 : 1) * (light > 0.9 && !lit ? 0.3 : 1);
        const [x, z] = facing ? [half, edge] : [edge, half];
        return [cx + x, y, cz + z, shade, 0, lit ? kind.lit : 0, hash(index + facing * 60)];
      },
    };
  });
  const roof: Part = {
    weight: 0.34,
    place: (u, v, w) => {
      const rim = w < 0.55;
      const flat = rim ? (v < 0.5 ? -half : half) : (v - 0.5) * 2 * half;
      const along = (u - 0.5) * 2 * half;
      const [x, z] = w < 0.27 ? [flat, along] : [along, flat];
      return [cx + x, height, cz + z, rim ? 1.1 : 0.5];
    },
  };
  return [...walls, roof];
}

function roofAt(x: number, z: number): number {
  const [column, row] = [Math.round(x), Math.round(z)];
  const street = Math.max(Math.abs(x - column), Math.abs(z - row)) > half - 0.01;
  if (street || Math.max(Math.abs(column), Math.abs(row)) > middle) return 0;
  return tower(column + middle + (row + middle) * side)[2];
}

const highest = Math.max(...towers.map(([, , height]) => height));
const stride = 0.26;
const climb = Math.tan(tilt) * stride;

/** False when another building stands between this grain and the reader. */
export function seen([x, y, z, , , tag]: Grain): boolean {
  if (tag === kind.crate) return true;
  const [dx, dz] = [-Math.sin(turn) * stride, Math.cos(turn) * stride];
  for (let step = 1; y + climb * step < highest; step++) {
    if (y + climb * step < roofAt(x + dx * step, z + dz * step) - 0.01) return false;
  }
  return true;
}
