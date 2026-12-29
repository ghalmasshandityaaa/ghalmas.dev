/** The pointer's tug on the wires, in drawing units. */
export interface Pull {
  x: number;
  y: number;
  /** Reciprocal of the reach on each axis. */
  scaleX: number;
  scaleY: number;
  strength: number;
}
