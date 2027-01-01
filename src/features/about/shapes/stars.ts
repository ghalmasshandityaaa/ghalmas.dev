import type { Skill } from '../data/skills';
import type { Part } from './solid';

const full = 2 * Math.PI;

// A bright core, four rays and a loose halo; skills from more jobs burn larger.
export function burst({ x, y, jobs }: Skill): Part[] {
  const size = 3 + jobs * 2.6;
  const accent = jobs > 4 ? 1 : 0;
  return [
    {
      weight: 0.1 + jobs * 0.11,
      place: (_, v, w) => {
        const r = size * (0.15 + 1.6 * v ** 3);
        const angle = w * full;
        return [x, y, r * Math.cos(angle), 1.1 - v * 0.5, accent, 0, r * Math.sin(angle)];
      },
    },
    {
      weight: 0.1 + jobs * 0.07,
      place: (u, v, w) => {
        const arm = Math.floor(w * 4);
        const r = size * (1 + 5.5 * u * u);
        const wide = (v - 0.5) * size * 0.3 * (1 - u);
        const [a, b] = arm % 2 ? [r, wide] : [wide, r];
        const flip = arm > 1 ? -1 : 1;
        return [x, y, a * flip, 0.95 * (1 - u * 0.75), accent, 0, b * flip];
      },
    },
    {
      weight: 0.14 + jobs * 0.12,
      place: (u, v, w) => {
        const r = size * (2 + 3.4 * v * v) + 3 * w;
        return [x, y, r * Math.cos(u * full), 0.3 * (1.1 - v), accent, 0, r * Math.sin(u * full)];
      },
    },
  ];
}
