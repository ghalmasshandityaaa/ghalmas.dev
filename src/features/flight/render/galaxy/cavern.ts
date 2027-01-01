const turn = 2 * Math.PI;

/** The cavern repeats after this depth, so its walls never run out ahead of the camera. */
export const span = 3.1;

export const sectors = 256;
export const slices = 96;
const pitch = span / slices;

/** Two buckled throats per span, folded by swells that never line up around the wall. */
export function wall(angle: number, u: number): number {
  const drift = angle + 0.42 * Math.sin(u + 1.3) + 0.24 * Math.sin(2 * angle - u + 4.1);
  const buckle = u + 0.34 * Math.sin(drift + 0.6) + 0.17 * Math.sin(3 * drift + u);
  return (
    1.02 +
    0.29 * Math.cos(2 * buckle) +
    0.2 * Math.sin(2 * drift - u + 0.4) +
    0.11 * Math.sin(3 * drift + 3 * buckle + 2.2) +
    0.06 * Math.sin(6 * drift - 4 * u + 1.1) +
    0.03 * Math.sin(13 * drift + 7 * buckle)
  );
}

// Dust gathers in lopsided banks and leaves whole flanks of the wall in darkness.
function bank(angle: number, u: number): number {
  const drift = angle + 0.7 * Math.sin(u + 2.2) + 0.3 * Math.sin(3 * u + angle);
  const mass =
    0.4 +
    0.44 * Math.sin(drift + 2 * u + 0.8) +
    0.34 * Math.sin(2 * drift - 3 * u + 3.9) +
    0.22 * Math.sin(5 * drift + 4 * u);
  return Math.max(0.12, Math.min(1, mass)) ** 2;
}

// Looking down the axis, find the fold that hides a patch of wall until the camera is close.
function sight({ radii, reach, lips }: Chart, cell: number): void {
  const radius = radii[cell] ?? 0;
  const slice = cell % slices;
  let nearest = 2 * span;
  lips[cell] = cell;
  for (let step = 1; step < slices; step++) {
    const lip = cell - step + (step > slice ? slices : 0);
    const fold = radii[lip] ?? 0;
    const near = (radius * step * pitch) / (radius - fold);
    if (fold < radius && near < nearest) {
      nearest = near;
      lips[cell] = lip;
    }
  }
  reach[cell] = nearest;
}

/** The dust in each patch of wall, how far off it can be seen, and the lip that hides it. */
export interface Chart {
  radii: Float32Array;
  mass: Float32Array;
  reach: Float32Array;
  lips: Uint16Array;
}

export function survey(): Chart {
  const radii = new Float32Array(sectors * slices);
  const mass = new Float32Array(radii.length);
  const reach = new Float32Array(radii.length);
  const lips = new Uint16Array(radii.length);
  for (let i = 0; i < radii.length; i++) {
    const angle = (Math.floor(i / slices) / sectors) * turn;
    const u = ((i % slices) / slices) * turn;
    radii[i] = wall(angle, u);
    mass[i] = bank(angle, u);
  }
  for (let i = 0; i < radii.length; i++) sight({ radii, mass, reach, lips }, i);
  // Spend the dust where it shows: on open wall, and twice as much where it gathers on a lip.
  for (let i = 0; i < radii.length; i++) {
    const lip = lips[i] ?? 0;
    const open = Math.min(span, reach[i] ?? 0);
    const edge = Math.min(span, (reach[lip] ?? 0) + ((i - lip + slices) % slices) * pitch);
    mass[i] = (mass[i] ?? 0) * (Math.max(0, open - 0.9) + 2 * Math.max(0, edge - open));
  }
  return { radii, mass, reach, lips };
}
