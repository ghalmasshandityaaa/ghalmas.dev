import type { DrawPlate } from '../types/draw-plate.type';

export interface Plate {
  /** Height of the viewBox; every plate is 1000 units wide. */
  readonly height: number;
  readonly draw: DrawPlate;
}
