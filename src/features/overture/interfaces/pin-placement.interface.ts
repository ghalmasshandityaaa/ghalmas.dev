export interface PinPlacement {
  readonly wire: number;
  readonly segment: number;
  /** Position along the segment's cubic, from 0 to 1. */
  readonly t: number;
}
