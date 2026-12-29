export interface LoopLayout {
  readonly middle: number;
  /** Radius of both lobes at the centre lane. */
  readonly radius: number;
  /** From the crossing to the centre of a lobe. */
  readonly distance: number;
  /** Angle at which the straights leave the lobes. */
  readonly slope: number;
}
