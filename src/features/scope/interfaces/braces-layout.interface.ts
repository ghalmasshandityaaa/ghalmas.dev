export interface BracesLayout {
  readonly middle: number;
  /** Half the height of a brace. */
  readonly half: number;
  /** Narrows the braces and arrows of a low drawing, 0..1. */
  readonly slim: number;
  /** From the centre of the drawing to the ends of a brace. */
  readonly hook: number;
  /** From the middle to the request above it and the response below it. */
  readonly gap: number;
  /** How far the request has moved right and the response left. */
  readonly travel: number;
}
