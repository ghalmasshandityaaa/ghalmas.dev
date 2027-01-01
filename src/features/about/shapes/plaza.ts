import { hash, type Part } from './solid';

const full = 2 * Math.PI;

export function flame(tag: number): Part {
  return {
    weight: 1.15,
    place: (u, v, w) => {
      const r = 0.125 * (w < 0.5 ? 1 : Math.sqrt(v));
      const angle = u * full * 89;
      return [r * Math.cos(angle), 0, r * Math.sin(angle), 0.95, 1, tag, u];
    },
  };
}

/** Paving around the foot, and rows of fountains on both sides. */
export function plaza(fountain: number): Part[] {
  const paving: Part = {
    weight: 2.1,
    place: (u, v, w) => {
      const ring = Math.floor(u * 15);
      const r = 1 + ring * 0.2 + (v < 0.7 ? 0 : (v - 0.7) * 0.6);
      const angle = w * full;
      return [r * Math.cos(angle), 0, r * Math.sin(angle), 0.62 * (1 - ring / 16)];
    },
  };
  const jets: Part = {
    weight: 0.6,
    place: (u, v, w) => {
      const jet = Math.floor(u * 14);
      const side = jet % 2 ? 1 : -1;
      const x = side * (1.1 + Math.floor(jet / 2) * 0.27);
      return [x, 0, v - 0.5, 0.75, hash(jet) > 0.7 ? 1 : 0, fountain, w];
    },
  };
  return [paving, jets];
}
