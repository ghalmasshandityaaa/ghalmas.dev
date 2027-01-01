import { at } from '@shared/lib/at';

/** One straight cut inside a unit cell: x runs along the band, y from the head to the foot. */
export interface Stroke {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

// Archaic Latin letterforms, as polylines of "xy" pairs on a 4 by 6 grid.
const glyphs: Record<string, string> = {
  A: '062046 1334',
  C: '400346',
  D: '00430600',
  E: '0006 0041 0243 0445',
  F: '0006 0041 0243',
  I: '2026',
  L: '000644',
  M: '060013203340',
  N: '06004540',
  O: '2143250321',
  Q: '2042240220 2426',
  S: '40024406',
  T: '0140 2026',
  V: '002640',
};

/**
 * The Duenos inscription, sixth century BC, without word breaks as it was cut.
 * Bands from the rim inwards: "a good man made me", "he who sends me swears by the gods",
 * "let no bad man take me".
 */
export const bands = ['DVENOSMEDFECEDENMANOMEINOM', 'IOVESATDEIVOSQOIMED', 'NEMEDMALOSTATOD'];

// Longer cuts get more copies, so every stroke holds the same density of stars.
function carve(path: string, cuts: Stroke[]): void {
  const point = (i: number) => [Number(path[i]) / 4 - 0.5, Number(path[i + 1]) / 6 - 0.5];
  for (let i = 0; i + 3 < path.length; i += 2) {
    const [from, to] = [point(i), point(i + 2)];
    const [x, y] = [at(from, 0), at(from, 1)];
    const cut = { x, y, dx: at(to, 0) - x, dy: at(to, 1) - y };
    const copies = Math.ceil(Math.hypot(cut.dx, cut.dy) * 9);
    for (let copy = 0; copy < copies; copy++) cuts.push(cut);
  }
}

export function letter(name: string): Stroke[] {
  const cuts: Stroke[] = [];
  for (const path of glyphs[name]?.split(' ') ?? []) carve(path, cuts);
  return cuts;
}
