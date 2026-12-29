export interface ScopePose {
  /** Between two disciplines: 0 is the first figure, 1 the second, 2 the third. */
  readonly morph: number;
  /** Height of the drawing when its width is 1000. */
  readonly height: number;
  /** Bottom of the whole block, below the labels, on the same scale. */
  readonly bottom: number;
  readonly drift: number;
  /** The red dot's position from the top of the block to its bottom, 0..1. */
  readonly pulse: number;
}
