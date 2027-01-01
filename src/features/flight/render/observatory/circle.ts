import { at } from '@shared/lib/at';
import { bands, letter } from './latin';
import { ignition, type Sample } from './stage';

const turn = 2 * Math.PI;
const cells = bands.flatMap((text, band) =>
  Array.from(text, (name, i) => ({ band, angle: (i + 0.5) / text.length, cuts: letter(name) })),
);
const centers = [0.865, 0.665, 0.465];

/** Which of the three bands holds a grain that lights at this scroll position. */
export function ring(birth: number): number {
  const reach = (birth - ignition) / 0.11;
  return reach > 0.765 ? 0 : reach > 0.565 ? 1 : 2;
}

function lay(point: Sample, radius: number, angle: number): void {
  point.x = radius * Math.sin(angle);
  point.z = radius * Math.cos(angle);
  point.birth = ignition + 0.11 * Math.min(1, radius);
}

// Heads face the centre, so the letters nearest the viewer stand upright.
function glyph(point: Sample): void {
  const { next } = point;
  const { band, angle, cuts } = at(cells, Math.floor(next() * cells.length));
  const cut = at(cuts, Math.floor(next() * cuts.length));
  const t = next();
  const x = cut.x + t * cut.dx + (next() - 0.5) * 0.1;
  const y = cut.y + t * cut.dy + (next() - 0.5) * 0.09;
  lay(point, at(centers, band) + y * 0.142, (angle + (x * 0.66) / at(bands, band).length) * turn);
  point.light = 1.1 + 0.8 * next();
  point.accent = 0.9 + 0.1 * next();
}

function rim(point: Sample): void {
  const { next } = point;
  const face = next();
  const edge = face < 0.32 ? 0 : face < 0.52 ? 1 : next();
  lay(point, 0.985 + 0.034 * edge + 0.004 * (next() - next()), next() * turn);
  point.y = 0.014 * (1 - edge ** 3);
  point.light = (edge === 0 ? 1.15 : edge === 1 ? 0.8 : 0.6) * (0.6 + 0.6 * next());
  point.accent = 0.08;
}

function divider(point: Sample): void {
  const { next } = point;
  const band = Math.floor(next() * 3);
  const { length } = at(bands, band);
  const middle = at(centers, band);
  if (next() < 0.36) {
    lay(point, middle + 0.185 * (next() - 0.5), (Math.floor(next() * length) / length) * turn);
  } else {
    lay(point, middle - 0.1 + 0.008 * Math.round(next()), next() * turn);
  }
  point.light = 0.3 + 0.35 * next();
  point.accent = 0.25;
}

function glow(point: Sample): void {
  const { next } = point;
  const radius = 0.34 * next() ** 1.4;
  lay(point, radius, next() * turn);
  point.light = 1.5 * (1 - radius / 0.36) * (0.4 + next());
  point.accent = 1;
}

export function circle(point: Sample, fraction: number): void {
  if (fraction < 0.69) glyph(point);
  else if (fraction < 0.85) rim(point);
  else if (fraction < 0.92) divider(point);
  else glow(point);
}
