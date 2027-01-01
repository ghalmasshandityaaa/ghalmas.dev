import { at } from '@shared/lib/at';
import { face, type Grain, type Next } from './solid';

export const sheets = 30;
export const envelope = 0;
const page = 1;
export const writing = 2;
export const loose = 3;
const rows = [0.34, 0.92, 0.8, 0.96, 0.62, 0.9, 0.74, 0.44];

const corner = (x: number, y: number) => [x, y * 0.66, 0.06] as const;
const folds = [
  [corner(-1, 1), corner(1, 1), corner(0, 0.1)],
  [corner(-1, -1), corner(0, 0.1), corner(-1, 1)],
  [corner(1, -1), corner(0, 0.1), corner(1, 1)],
  // The open flap leans back from the top edge.
  [
    [-1, -0.66, -0.06],
    [0, -1.32, -0.34],
    [1, -0.66, -0.06],
  ],
] as const;

function paper(grain: Grain, next: Next): void {
  const index = Math.floor(next() * 4);
  const fold = at(folds, index);
  const seam = next() < 0.3;
  const turn = Math.floor(next() * 3);
  face(grain, next, [...fold.slice(turn), ...fold.slice(0, turn)], seam);
  grain.part = envelope;
  grain.light =
    (seam ? 0.95 : index === 3 ? 0.3 : index === 0 ? 0.62 : 0.42) * (0.6 + 0.6 * next());
}

// One edge in six grains, the rest spread over the sheet.
function sheet(grain: Grain, next: Next): void {
  grain.x = next() * 2 - 1;
  grain.y = next() * 2 - 1;
  const edge = next();
  if (edge < 0.16) grain.x = Math.sign(grain.x);
  else if (edge < 0.3) grain.y = Math.sign(grain.y);
  grain.light = (edge < 0.3 ? 0.85 : 0.34) * (0.6 + 0.6 * next());
}

function script(grain: Grain, next: Next): void {
  const row = Math.floor(next() * rows.length);
  const along = next() * at(rows, row);
  const last = row === rows.length - 1;
  grain.part = writing;
  grain.u = (row + along) / rows.length;
  grain.x = -0.78 + along * 1.56;
  const loop = Math.sin(along * 95 + row * 2) * (0.5 + 0.5 * Math.sin(along * 31 + row * 5));
  grain.y = -0.76 + row * 0.185 + loop * (last ? 0.05 : 0.027) + (next() - 0.5) * 0.012;
  grain.light = 0.7 + 0.5 * next();
  grain.accent = last ? 1 : 0;
}

/** An open envelope, the page inside it, the writing on the page, and loose sheets. */
export function place(grain: Grain, next: Next): void {
  const kind = next();
  if (kind < 0.4) paper(grain, next);
  else if (kind < 0.55) {
    sheet(grain, next);
    grain.part = page;
  } else if (kind < 0.69) script(grain, next);
  else {
    sheet(grain, next);
    grain.part = loose + Math.floor(next() * sheets);
  }
}
