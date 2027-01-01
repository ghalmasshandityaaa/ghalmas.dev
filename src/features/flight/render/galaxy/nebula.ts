import { random } from '../../random';
import { type Chart, sectors, slices, span, survey, wall } from './cavern';

const turn = 2 * Math.PI;
/** x, y, depth in spans, light, ink, swell, reach, then the lip's scale, offset and reach. */
export const stride = 10;

// Every grain keeps the lip that hides it, where it waits until the camera can see past.
function settle(field: Float32Array, chart: Chart, next: () => number) {
  const { radii, reach, lips } = chart;
  return (i: number, cell: number): void => {
    const slice = cell % slices;
    // Overlap neighbouring sectors so the chart leaves no seams along a lip.
    const angle = (((cell - slice) / slices + 2 * (next() + next()) - 1.5) / sectors) * turn;
    const depth = (slice + next()) / slices;
    // Billow outwards only, which keeps the inner lip of every fold crisp.
    const plume = next() ** 4;
    const radius = wall(angle, depth * turn) + 0.9 * plume + 0.008 * (next() - next());
    const lip = lips[cell] ?? 0;
    field[i] = radius * Math.cos(angle);
    field[i + 1] = radius * Math.sin(angle);
    field[i + 2] = depth;
    field[i + 3] = (0.55 + 1.3 * next() ** 3) * (1 - 0.5 * plume);
    field[i + 4] = next() ** 6;
    field[i + 5] = (Math.round(((2 * angle) / turn + 3 * depth) * 256) + 256) % 256;
    field[i + 6] = reach[cell] ?? 0;
    field[i + 7] = (radii[lip] ?? 0) / (radii[cell] ?? 1);
    field[i + 8] = (((cell - lip + slices) % slices) / slices) * span;
    field[i + 9] = reach[lip] ?? 0;
  };
}

/** Interleaved dust walls, laid patch by patch so neighbours stay close in memory, then stars. */
export function nebula(count: number): Float32Array {
  const field = new Float32Array(count * stride);
  const next = random(137);
  const chart = survey();
  const place = settle(field, chart, next);
  const walls = Math.floor(count * 0.95);
  const share = walls / chart.mass.reduce((sum, mass) => sum + mass, 0);
  let due = 0;
  let i = 0;
  chart.mass.forEach((mass, cell) => {
    due += mass * share;
    for (; i < Math.min(due, walls); i++) place(i * stride, cell);
  });
  for (i *= stride; i < field.length; i += stride) {
    field[i] = 5 * (next() - 0.5);
    field[i + 1] = 5 * (next() - 0.5);
    field[i + 2] = next();
    field[i + 3] = 0.25 + 1.3 * next() ** 6;
    field[i + 4] = next() ** 4;
    field[i + 5] = Math.floor(256 * next());
    field[i + 6] = 2 * span;
  }
  return field;
}
