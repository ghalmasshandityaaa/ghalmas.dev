import type { Study } from '../data/studies';
import { payments } from './payments';

export const strips = 80;
export const samples = 144;
export type Surface = (u: number, strip: number) => [number, number, number];
const { cos, sin, PI, exp, floor } = Math;
const turn = PI * 2;

const market: Surface = (u, strip) => {
  const depth = strip / strips - 0.5;
  const t = u + depth * 0.1;
  const crest = exp(-((t - 0.61) ** 2) * 48) + 0.57 * exp(-((t - 0.26) ** 2) * 118);
  const noise = 0.1 * sin(32 * t) + 0.055 * cos(75 * t) + 0.046 * sin(142 * t);
  const y = 0.48 - 0.38 * u - depth * 0.64 - (crest + noise) * (0.79 + 0.12 * sin(depth * 9));
  return [(u - 0.5) * 1.79 + depth * 0.43, y, -depth * 1.4];
};

const warehouse: Surface = (u, strip) => {
  const angle = u * turn;
  const radius = (0.87 - (strip % 4) * 0.085) / (Math.abs(sin(angle)) + Math.abs(cos(angle)));
  const layer = (floor(strip / 4) - 9.5) * 0.063;
  const depth = radius * sin(angle);
  return [radius * cos(angle), layer + 0.45 * depth, depth - layer * 0.45];
};

const video: Surface = (u, strip) => {
  const t = strip / strips;
  const radius = 0.12 + (0.48 + 0.12 * cos(t * 52)) * sin(t * 3 * PI) ** 2;
  const wave = radius * sin(turn * u);
  return [(t - 0.5) * 1.7 + wave * 0.32, (0.5 - t) * 0.78 + radius * cos(turn * u), wave];
};

const wages: Surface = (u, strip) => {
  const angle = ((strip % 6) * turn) / 6 + 0.4;
  const progress = strip / strips;
  const radius = (0.34 + progress * 0.14) * (1 - cos(u * turn));
  const width = (0.09 + progress * 0.14) * sin(u * turn);
  return [
    radius * cos(angle) - width * sin(angle),
    radius * sin(angle) + width * cos(angle),
    (progress - 0.5) * 0.65 + 0.38 * sin(u * turn),
  ];
};

export const surfaces: Record<Study['slug'], Surface> = {
  'market-data': market,
  payments,
  warehouse,
  video,
  hris: wages,
};
