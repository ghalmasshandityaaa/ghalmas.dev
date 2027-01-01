import { smoothStep } from '@shared/math/smooth-step';
import { tall, wide, type Stage } from '../observatory/stage';
import { lerp } from '../project';
import type { View } from '../star';

export interface Landing {
  /** Six stones in one row, or two rows of three. */
  portrait: boolean;
  zoom: number;
  /** Screen height of the horizon, and how far it falls away towards the sides. */
  crest: number;
  arc: number;
}

export function stage({ width, height }: View): Stage {
  return width < height * 1.05 ? tall : wide;
}

/** One horizon for the globe, its stones and the ritual floor, so the camera lands on one place. */
export function landing(view: View, p: number): Landing {
  const portrait = view.width < 760 || stage(view) === tall;
  const rise = smoothStep((p - 5.32) / 0.47);
  const land = smoothStep((p - 6.27) / 0.27);
  const zoom = 0.8 + 0.2 * smoothStep((p - 5.32) / 0.29) + 0.32 * land;
  const crest = lerp(lerp(1.06, portrait ? 0.714 : 0.601, rise), stage(view).horizon, land);
  return { portrait, zoom, crest, arc: (portrait ? 0.38 : 0.97) * zoom * (1 - land) };
}
