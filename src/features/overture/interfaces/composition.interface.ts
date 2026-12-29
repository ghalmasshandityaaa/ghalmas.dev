import type { Sheet } from '../types/sheet.type';
import type { PinPlacement } from './pin-placement.interface';
import type { Point } from './point.interface';

export interface Composition {
  readonly width: number;
  readonly height: number;
  readonly wireCount: number;
  readonly restSheet: Sheet;
  readonly openSheet: Sheet;
  readonly restNode: Point;
  readonly openNode: Point;
  /** Ordered by wire: pins are drawn in wire order. */
  readonly pinPlacements: readonly PinPlacement[];
}
