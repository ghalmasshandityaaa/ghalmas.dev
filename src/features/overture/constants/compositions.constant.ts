import type { Composition } from '../interfaces/composition.interface';
import { TALL_COMPOSITION } from './tall-composition.constant';
import { WIDE_COMPOSITION } from './wide-composition.constant';

/** In DOM order: `overture-stage.css` swaps to the second engraving on narrow stages. */
export const COMPOSITIONS: readonly Composition[] = [WIDE_COMPOSITION, TALL_COMPOSITION];
