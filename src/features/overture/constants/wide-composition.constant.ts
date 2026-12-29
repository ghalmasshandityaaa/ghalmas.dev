import type { Composition } from '../interfaces/composition.interface';
import { WIDE_OPEN_SHEET } from './wide-open-sheet.constant';
import { WIDE_REST_SHEET } from './wide-rest-sheet.constant';

export const WIDE_COMPOSITION: Composition = {
  width: 1440,
  height: 530,
  wireCount: 29,
  restSheet: WIDE_REST_SHEET,
  openSheet: WIDE_OPEN_SHEET,
  restNode: { x: 1164, y: 289 },
  openNode: { x: 1320, y: 216 },
  pinPlacements: [
    { wire: 0, segment: 0, t: 0.66 },
    { wire: 0, segment: 3, t: 0.89 },
    { wire: 0, segment: 4, t: 0.96 },
    { wire: 5, segment: 5, t: 0.86 },
    { wire: 28, segment: 1, t: 0.25 },
  ],
};
