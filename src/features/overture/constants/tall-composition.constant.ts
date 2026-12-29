import type { Composition } from '../interfaces/composition.interface';
import { TALL_OPEN_SHEET } from './tall-open-sheet.constant';
import { TALL_REST_SHEET } from './tall-rest-sheet.constant';

export const TALL_COMPOSITION: Composition = {
  width: 390,
  height: 490,
  wireCount: 22,
  restSheet: TALL_REST_SHEET,
  openSheet: TALL_OPEN_SHEET,
  restNode: { x: 303, y: 282 },
  openNode: { x: 353, y: 193 },
  pinPlacements: [
    { wire: 0, segment: 0, t: 0.66 },
    { wire: 0, segment: 3, t: 0.89 },
    { wire: 0, segment: 4, t: 0.96 },
    { wire: 21, segment: 1, t: 0.25 },
  ],
};
