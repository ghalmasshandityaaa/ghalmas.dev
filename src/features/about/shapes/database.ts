import type { Part } from './solid';

const radius = 0.5;
const height = 0.28;
const gap = 0.07;
const full = 2 * Math.PI;

// Only the half of the drum that faces the reader is drawn.
function wall(x: number, y: number, tag: number): Part {
  return {
    weight: 0.62,
    place: (u, v, w) => {
      const edge = w < 0.2;
      const angle = u * Math.PI;
      const shade = 0.16 + 0.5 * Math.max(0, Math.cos(angle - 2.3)) ** 2;
      const high = edge ? (v < 0.5 ? 0 : 1) : v;
      const light = edge ? 0.95 : shade;
      const px = x + radius * Math.cos(angle);
      return [px, y - high * height, radius * Math.sin(angle), light, 0, tag, 0];
    },
  };
}

// Table rows wrap around each drum.
function rows(x: number, y: number, tag: number): Part {
  return {
    weight: 0.34,
    place: (u, v, w) => {
      const row = Math.floor(v * 4);
      const cell = Math.floor(u * 18);
      const angle = ((cell + 0.12 + (u * 18 - cell) * 0.72) / 18) * Math.PI;
      const high = (0.16 + row * 0.2 + w * 0.09) * height;
      const [px, pz] = [x + radius * Math.cos(angle), radius * Math.sin(angle)];
      return [px, y - high, pz, 0.72, (cell * 7 + row * 5) % 23 === 0 ? 1 : 0, tag, 0];
    },
  };
}

function lid(x: number, y: number, tag: number): Part {
  return {
    weight: 0.3,
    place: (u, v, w) => {
      const rim = w < 0.5;
      const r = rim ? radius : radius * Math.sqrt(v);
      const light = rim ? 1 : 0.22 + 0.2 * v;
      return [x + r * Math.cos(u * full), y, r * Math.sin(u * full), light, 0, tag, 0];
    },
  };
}

/** Three stacked drums, each with its own rows. */
export function database(x: number, y: number): Part[] {
  const tall = 3 * height + 2 * gap;
  return [0, 1, 2].flatMap((i) => {
    const top = y + tall / 2 - i * (height + gap);
    return [lid(x, top, 7 + i), wall(x, top, 7 + i), rows(x, top, 7 + i)];
  });
}
