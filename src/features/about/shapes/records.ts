import { clamp } from '@shared/math/clamp';
import { smoothStep } from '@shared/math/smooth-step';
import { lens } from './lens';
import { play } from './play';
import { hash, solid, type Grain, type Part, type Shape } from './solid';

const rows = 30;
const arc = 2.9;
const fields = [
  [-1.62, 0.22],
  [-1.28, 0.62],
  [-0.5, 0.95],
  [0.6, 0.48],
] as const;
const [plain, wrong, tick, gate, rim] = [0, 1, 2, 3, 4];

// A record that fails the check has its text knocked out of line, one piece at a time.
function field(start: number, span: number, column: number): Part {
  return {
    weight: span,
    place: (u, v, w): Grain => {
      const row = Math.floor(v * rows);
      const length = span * (0.55 + 0.45 * hash(row * 5 + column));
      const broken = row % 3 === 1 && column > 0;
      const piece = Math.floor(u * 6) + row * 40 + column * 9;
      const nudge = broken ? (hash(piece) - 0.5) * 0.15 : 0;
      const angle = (row + 0.5) / rows + ((w - 0.5) * 0.36) / rows;
      return [start + u * length, angle, nudge, 0.74, 0, broken ? wrong : plain, hash(piece + 3)];
    },
  };
}

// The tick at the end of a corrected record.
const ticks: Part = {
  weight: 0.2,
  place: (u, v, w) => {
    const row = Math.floor((v * rows) / 3) * 3 + 1;
    const x = 1.3 + 0.17 * u + (w - 0.5) * 0.02;
    const rise = u < 0.35 ? 0.35 - u : (u - 0.35) * 1.1;
    return [x, (row + 0.18 + rise) / rows, 0, 1, 1, tick];
  },
};

const scan: Part = {
  weight: 0.16,
  place: (u, _, w) => [-1.95 + 3.58 * u, 0.5 + (w - 0.5) ** 3 * 0.05, 0, 1, 1, gate],
};

const rims: Part = {
  weight: 0.22,
  place: (u, v) => [u < 0.5 ? -1.76 : 1.6, v, 0, 0.55, 0, rim],
};

/** A drum of customer records rolls past a check; the broken ones come out straight and green. */
export function records(): Shape {
  const points = solid([...fields.map(([x, span], i) => field(x, span, i)), ticks, scan, rims]);
  return (box, { time }) => {
    const put = lens({
      box,
      size: [3.4, 2.15],
      yaw: 0.42 + Math.sin(time * 0.3) * 0.05,
      pitch: 0.06,
      far: 4.6,
    });
    const roll = time * 0.016;
    return play(points, put, (grain) => {
      const { tag } = grain;
      const turn = tag === gate ? grain.y : (grain.y + roll) % 1;
      const angle = (turn - 0.5) * arc;
      const fixed = tag === wrong || tag === tick ? smoothStep((angle + 0.03) / 0.16) : 0;
      const loose = tag === wrong ? 1 - fixed : 0;
      const deep = Math.cos(angle);
      const shade = clamp(deep * 1.25, 0.12, 1);
      grain.x += (grain.extra - 0.5) * 0.16 * loose;
      grain.y = Math.sin(angle) + grain.z * loose;
      grain.z = tag === gate ? 1.03 : deep;
      grain.light *= shade * (tag === tick ? fixed : 1 - loose * 0.25);
      grain.light += fixed * shade * 0.3;
      grain.accent = Math.max(grain.accent, fixed);
    });
  };
}
