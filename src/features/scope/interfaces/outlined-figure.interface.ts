import type { Figure } from './figure.interface';
import type { Outline } from './outline.interface';

export interface OutlinedFigure extends Figure {
  readonly outline: Outline;
  /** Each node's place on its half of the outline, in cubics from the start. */
  readonly seats: readonly number[];
}
