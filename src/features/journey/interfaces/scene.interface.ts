import type { DrawPlate } from '../types/draw-plate.type';
import type { StrokePaths } from '../types/stroke-paths.type';

/** An engraving on the page, with its last measured box and last painted state. */
export interface Scene {
  readonly svg: SVGSVGElement;
  readonly draw: DrawPlate;
  readonly strokes: readonly StrokePaths[];
  readonly rider: SVGPathElement;
  readonly isMarket: boolean;
  top: number;
  height: number;
  progress: number;
  mix: number;
}
